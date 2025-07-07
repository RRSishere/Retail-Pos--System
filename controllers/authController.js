
const bcrypt = require("bcryptjs");
const User = require('../models/user');
const jwt = require('jsonwebtoken');


const signup = async(req,res) => {
    try{
        const { username, password, role} = req.body;

        if(!username || !password || !role) {
            return res.status(400).json({ error: "All fields are required "});
        }

        const existingUser = await User.findOne({ username });
        if(existingUser){
            return res.status(409).json({ error: "user already exists"});
        }

        const hashedPassword = await bcrypt.hash(password,10);


        const user = new User({
            username,
            password: hashedPassword,
            role
        });

        await user.save();
        res.redirect('/auth/login'); 
    } catch (error){
        console.error('signup error: ', error);
        res.status(500).json({ error:'server error'});
    }

    

} ;





const login = async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });

  if (!user) return res.status(400).send('Invalid credentials');

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.status(400).send('Invalid credentials');

  const token = jwt.sign(
    { userId: user._id, role: user.role, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );

  // Set token in a cookie
  res.cookie('token', token, { httpOnly: true });

  // Redirect based on role
  if (user.role === 'admin') {
    return res.redirect('/admin/dashboard');
  } else if (user.role === 'cashier') {
    return res.redirect('/cashier/sales/new');
  } else {
    return res.status(400).send('Invalid role');
  }
};



module.exports={
    signup,
    login
};