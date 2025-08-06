import mongoose from "mongoose";

const dbConnectedListner = ()=>{
    console.log("DataBase Connected!!!")
};

const connectDB =  async ()=>{
    try{
        mongoose.connection.on('connected',dbConnectedListner)
        await mongoose.connect(`${process.env.MONGODB_URI}/hotel-booking`)
    }catch(error){
        console.log(error.message);
    }
}

export default connectDB;