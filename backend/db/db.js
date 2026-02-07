import mongoose from "mongoose"

const connect_db = async () =>{
    try{
       const connection  = await mongoose.connect(process.env.MONGODB_URI);
       console.log(`mongo db connected : ${connection.connection.host}`);
    }
    catch(error){
        console.log("Mongo db connection failed ", error);
        process.exit(1);
    }
};

export default connect_db;
