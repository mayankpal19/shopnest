const mongoose=require("mongoose");
const userSchema=new Mongoose.Schema({
    name:{
        type:String,
        required:true
    },
    email:{
        type:string,
        required:true,
        unique:true

    },
    password:{
        type:String,
        required:true,
        unique:true

    },
    role:{
        type:String,
      enum:["user","admin"],
      default:"user"
    }
}
);
module.exports=mongoose.model("User",userSchema);


