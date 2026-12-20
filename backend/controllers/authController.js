// const User=require("../model/User");
// const registerUser=async(req,res)=>{
//     const {name,email,password}=req.body;
//     try{
//         const existingUser=await User.findOne({email});
//         if(existingUser){
//             return res.status(400).json({message:"User already exists"});
//         }
//         const registerUser=async(req,res)=>{
//         const salt=await bcrypt.genSalt(10);
            

    
//     const user=new User.create({name,email,password});
//     if(user){
//         const otp=Math.floor(100000 + Math.random() * 900000).toString();
//         const message=`Your OTP for registration is ${otp}`;
//         await sendEmail(email,`OTP for registration`,message);
//     }
//     return res.status(201).json({
//       message: "Registration successful. OTP sent to email.",
//       userId: user._id,
//       email: user.email,
    
// });
        

// } catch(error){
//     return res.status(500).json({message:"Server error"});
// }

const bcrypt = require("bcryptjs");
const User = require("../model/User");
const sendEmail = require("../utils/sendEmail"); // adjust path to your mail utility
const jwt = require("jsonwebtoken");
const sendEmail = require("../utils/sendMail"); // adjust path to your mail utility

const generateToken=(id)=>{
    return jwt.sign({id},process.env.JWT_SECRET,{expiresIn:"30d"});
}

const registerUser = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "Please provide name, email, and password" });
  }

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    // 1. Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 2. Generate 6-digit OTP and 10-minute expiry
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = Date.now() + 10 * 60 * 1000;

    // 3. Create user in DB (store OTP so you can verify it in /verify-otp)
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      otp,
      otpExpires,
      isVerified: false,
    });

    // 4. Send OTP email
    const message = `Your OTP for registration is ${otp}. It is valid for 10 minutes.`;
    await sendEmail(email, "OTP for registration", message);

    // 5. Return response to client
    return res.status(201).json({
      message: "Registration successful. OTP sent to email.",
      userId: user._id,
      email: user.email,
    });
  } catch (error) {
    console.error("Register error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};
const loginUser=async(req, res)=>{
    const {email,password}=req.body;
    try{
        const user=await User.findOne({email});
        if(user && (await bcrypt.compare(password,user.password))){
          res.json({
            _id:user._id,
            name:user.name,
            email:user.email,
            token:generateToken(user._id),
          });
        } else {
          res.status(401).json({ message: "Invalid email or password" });
        }
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Server error" });
    }
}
const getUser=async(req,res)=>{
  try{
    const user=await User.findById(req.user.id).select("-password");
    res.json(user);
  } catch (error) {
    console.error("Get user error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { registerUser, loginUser, getUser };
