import mongoose from "mongoose";
import bcrypt from "bcrypt";
const UserSchema = new mongoose.Schema(
{
   fullName : {
     type : String,
     required: true
   },
   email : {
     type : String,
     required: true,
     unique : true
   },
   password : {
    type : String,
     required: true 
   },
   profilePhoto : {
     type : String
   },
   refreshToken : {
    type : String
   },
   role : {
    type : String,
    enum : ['user','admin'],
    default : 'user'
   }
},{timestamps : true}
);

UserSchema.pre('save',async function(){
    if(!this.isModified("password")) return
    this.password = await bcrypt.hash(this.password,10)
    return ;
})
export const User = mongoose.model('User',UserSchema);
