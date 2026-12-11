import mongoose from "mongoose";

const connectDB = async ()=>{
    try{
      await mongoose.connect(process.env.MONGODB_URI)  
      console.log("db connected")
    }catch(error){
        console.log("DataBase connection error:",error.message)
        process.exit(1)
    }
}
export default connectDB
