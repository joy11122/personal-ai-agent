import mongoose,{Schema,type Model} from 'mongoose';
interface RateRecord {key:string;count:number;expiresAt:Date}
const schema=new Schema<RateRecord>({key:{type:String,required:true,unique:true},count:{type:Number,required:true,default:0},expiresAt:{type:Date,required:true}});schema.index({expiresAt:1},{expireAfterSeconds:0});
export const RateLimit=(mongoose.models.RateLimit as Model<RateRecord>|undefined)??mongoose.model<RateRecord>('RateLimit',schema);
