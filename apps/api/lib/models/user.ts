import mongoose,{Schema,type Model} from 'mongoose';
const schema=new Schema({name:{type:String,required:true,trim:true,maxlength:80},email:{type:String,required:true,lowercase:true,trim:true,maxlength:254},passwordHash:{type:String,required:true,select:false}},{timestamps:true}); schema.index({email:1},{unique:true});
interface UserRecord {name:string;email:string;passwordHash:string;_id:mongoose.Types.ObjectId}
export const User=(mongoose.models.User as Model<UserRecord>|undefined)??mongoose.model<UserRecord>('User',schema);
