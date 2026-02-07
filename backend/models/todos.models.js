import mongoose from "mongoose";

const todosSchema = new mongoose.Schema(
{
   description : {
     type : String,
     required: true
   },
   isCompleted : {
     type : Boolean,
     default : false
   },
   deadline : {
    type : Date ,
    required : true
   },
   priority : {
    type : Number,
    enum : [1,2,3]
   },
   notes : {
    type : String
   },
   createdBy : {
    type : mongoose.Schema.Types.ObjectId,
    ref : "User",
    required : true
   },
   parentTodo : {
    type : mongoose.Schema.Types.ObjectId,
    ref : "todos"
   },
   isDeleted : {
    type : Boolean,
    default : false
   }
},{timestamps : true}
);

export const Todos = mongoose.model('Todos',todosSchema);
