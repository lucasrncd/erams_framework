import { passwordError } from '../utils/passwordPolicy.js';

const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const text = (max, required = false) => value => typeof value === 'string' && value.length <= max && !/[\u0000-\u001f\u007f]/u.test(value) && (!required || Boolean(value.trim()));
const prose = (max, required = false) => value => typeof value === 'string' && value.length <= max && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/u.test(value) && (!required || Boolean(value.trim()));
const number = (min, max) => value => (typeof value === 'number' || (typeof value === 'string' && /^\d+$/.test(value))) && Number.isSafeInteger(Number(value)) && Number(value) >= min && Number(value) <= max;
const boolean = value => typeof value === 'boolean';
const uuid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
const optional = fn => value => value === undefined || value === null || fn(value);
const dateOnly = value => text(10,true)(value) && /^\d{4}-\d{2}-\d{2}$/.test(value) && new Date(value).toISOString().slice(0,10) === value && value <= new Date().toISOString().slice(0,10);
function validateFields(body, fields) {
  return object(body) && Object.keys(body).every(key => Object.hasOwn(fields,key)) && Object.entries(fields).every(([key,check]) => check(body[key]));
}
function middleware(fields) {
  return (req,res,next) => {
    let valid=false;
    try { valid=validateFields(req.body,fields); } catch { /* malformed values are validation errors */ }
    if (!valid) return res.status(400).json({success:false,error:'Invalid request fields or values.'});
    next();
  };
}
const loginFields={identifier:optional(text(254,true)),emailOrId:optional(text(254,true)),email:optional(text(254,true)),password:value=>typeof value==='string' && value.length>0 && new TextEncoder().encode(value).length<=4096};
export const validateLogin=(req,res,next)=>middleware(loginFields)(req,res,()=>{
  if (![req.body.identifier,req.body.emailOrId,req.body.email].some(Boolean)) return res.status(400).json({success:false,error:'Email/ID and password are required.'});
  next();
});
export const validateRefresh=middleware({refresh_token:text(4096,true)});
export const validateProgress=middleware({progress:text(32,true),expectedStatus:text(32,true),remarks:optional(prose(2000)),returnConfirmed:optional(boolean),rejection_reason:optional(prose(2000))});
export const validateReason=middleware({reason:prose(2000,true)});
export const validateEmpty=(req,res,next)=>{ req.body ??= {}; return middleware({})(req,res,next); };
const resource={title:text(500,true),authors:optional(text(1000)),year:number(2021,2026),course:optional(text(30)),category:optional(text(100)),abstract:optional(value=>typeof value==='string' && value.length<=20000 && !/[\u0000\u007f]/u.test(value)),isAvailable:optional(boolean)};
export const validateResource=middleware(resource);
const model={id:optional(value=>number(1,Number.MAX_SAFE_INTEGER)(value)||text(80,true)(value)),modelCode:text(80,true),name:text(200,true),specification:optional(text(2000)),quantity:number(0,1000000)};
export const validateEquipment=middleware({name:text(200,true),category:text(100,true),description:optional(prose(4000)),models:value=>Array.isArray(value)&&value.length>0&&value.length<=100&&value.every(m=>validateFields(m,model))});
export const validateEquipmentAvailability=middleware({available:boolean});
export const validateResourceAvailability=middleware({isAvailable:boolean});
export const validateRegistrationFields=middleware({
  email:value=>text(254,true)(value)&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
  password:value=>passwordError(value)==='',role:value=>text(20,true)(value),id_number:value=>text(64,true)(value)&&/^[a-z0-9 -]+$/i.test(value),
  first_name:text(100,true),last_name:text(100,true),middle_name:optional(text(100)),ext_name:optional(text(30)),birthdate:dateOnly,
  address:optional(text(500)),department:optional(text(150)),college:optional(text(100)),year:optional(value=>number(1,6)(value)||typeof value==='string'&&/^[1-6](st|nd|rd|th)$/.test(value)),course:optional(text(30)),block:optional(text(20)),
});
export function validateQuery(allowed) {
  return (req,res,next)=>{
    if (Object.keys(req.query).some(key=>!allowed.includes(key)) || Object.values(req.query).some(value=>typeof value!=='string'||value.length>300||/[\u0000-\u001f\u007f]/u.test(value)) || (req.query.limit !== undefined && !number(1,100)(req.query.limit))) return res.status(400).json({success:false,error:'Invalid query parameters.'});
    next();
  };
}
export function validateIds(req,res,next) {
  for (const key of ['id','equipment_id','resource_id']) {
    if (req.params[key] !== undefined && (!/^\d{1,16}$/.test(req.params[key]) || !number(1,Number.MAX_SAFE_INTEGER)(req.params[key]))) return res.status(400).json({success:false,error:'A positive numeric ID is required.'});
  }
  next();
}

export const validateUuidParam = (name = 'id') => (req, res, next) => {
  if (!uuid(req.params?.[name])) return res.status(400).json({ success: false, error: 'Profile ID must be a valid UUID.' });
  next();
};
