import { createHmac, randomBytes } from 'node:crypto';
import { supabaseAdmin } from '../config/supabase.js';
import { logError } from '../utils/securityLog.js';

export function createMemoryStore({now=Date.now,maxEntries=10000}={}) {
  const counters=new Map();
  return {async consume(key,windowMs,limit) {
    const time=now();let counter=counters.get(key);
    if (!counter || counter.expires<=time) {
      if(counters.size>=maxEntries) for(const [id,value] of counters) if(value.expires<=time) counters.delete(id);
      if(!counters.has(key)&&counters.size>=maxEntries) throw new Error('Limiter capacity exceeded');
      counter={count:0,expires:time+windowMs};counters.set(key,counter);
    }
    counter.count=Math.min(counter.count+1,limit+1);
    return {allowed:counter.count<=limit,retryAfter:Math.max(1,Math.ceil((counter.expires-time)/1000))};
  }};
}
export function createDatabaseStore(client=supabaseAdmin) {
  return {async consume(key,windowMs,limit) {
    const {data,error}=await client.rpc('consume_security_limit_v1',{p_key:key,p_window_ms:windowMs,p_limit:limit});
    const row=Array.isArray(data)?data[0]:null;
    if(error||typeof row?.allowed!=='boolean'||!Number.isInteger(row.retry_after)||row.retry_after<1) throw new Error('Limiter unavailable');
    return {allowed:row.allowed,retryAfter:row.retry_after};
  }};
}
export function createLimiter({store,secret,namespace,limit,windowMs,key}) {
  return async(req,res,next)=>{
    try {
      const identity=key(req);
      if(identity===null) return next();
      const digest=createHmac('sha256',secret).update(`${namespace}:${identity}`).digest('hex');
      const result=await store.consume(digest,windowMs,limit);
      if(!result.allowed) return res.set('Retry-After',String(result.retryAfter)).status(429).json({success:false,error:'Too many attempts. Please try again later.'});
      next();
    } catch {
      logError('rate_limit.unavailable');
      return res.status(503).json({success:false,error:'Request protection is temporarily unavailable. Please try again.'});
    }
  };
}
export function createRateLimiters({env=process.env,store}={}) {
  const production=env.NODE_ENV==='production';
  const mode=env.RATE_LIMIT_STORE||(production?'supabase':'memory');
  if(!['supabase','memory'].includes(mode)||production&&mode!=='supabase') throw new Error('Production requires RATE_LIMIT_STORE=supabase');
  const secret=env.RATE_LIMIT_SECRET||(mode==='memory'?randomBytes(32).toString('hex'):null);
  if(!secret||secret.length<32) throw new Error('RATE_LIMIT_SECRET must contain at least 32 characters');
  const selected=store||(mode==='supabase'?createDatabaseStore():createMemoryStore());
  const make=(namespace,limit,windowMs,key=req=>req.ip)=>createLimiter({store:selected,secret,namespace,limit,windowMs,key});
  return {
    api:make('api-source',600,5*60*1000),
    loginSource:make('login-source',100,15*60*1000),
    loginIdentity:make('login-source-identity',10,15*60*1000,req=>{
      const id=req.body?.identifier||req.body?.emailOrId||req.body?.email;
      return typeof id==='string'?`${req.ip}:${id.trim().replace(/\s+/g,'').toLowerCase()}`:null;
    }),
    registration:make('registration-source',5,60*60*1000),
    refresh:make('refresh-source',120,5*60*1000),
  };
}
