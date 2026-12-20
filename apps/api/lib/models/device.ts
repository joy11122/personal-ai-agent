import mongoose,{Schema,type Model} from 'mongoose';
interface DeviceRecord {userId:mongoose.Types.ObjectId;deviceId:string;name:string;platform:'android'|'web';lastSeenAt:Date;revokedAt:Date|null;createdAt?:Date;updatedAt?:Date}
const schema=new Schema({userId:{type:Schema.Types.ObjectId,ref:'User',required:true,index:true},deviceId:{type:String,required:true},name:{type:String,required:true,maxlength:80},platform:{type:String,enum:['android','web'],required:true},lastSeenAt:{type:Date,default:Date.now},revokedAt:{type:Date,default:null}},{timestamps:true}); schema.index({userId:1,deviceId:1},{unique:true});
export const Device=(mongoose.models.Device as Model<DeviceRecord>|undefined)??mongoose.model<DeviceRecord>('Device',schema);
