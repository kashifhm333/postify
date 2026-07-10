const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const userModel = require("./models/user")
const postModel = require("./models/post")
const jwt = require("jsonwebtoken")
const bcrypt = require('bcrypt');
const app = express();
const multer = require('multer');
const crypto = require('crypto');

app.use(express.static(path.join(__dirname, 'public')))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.set("view engine", "ejs")
app.use(cookieParser());


app.get("/",(req,res)=>{
    res.render("index")
})

            // uploaddd
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, './public/images/uploads') // Use relative path
  },
  filename: function (req, file, cb) {
    crypto.randomBytes(16, (err, bytes) => {
      const fn = bytes.toString('hex') + path.extname(file.originalname);
      cb(null, fn);
    })
  }
})
const upload = multer({ storage: storage })




                // Register
app.post("/register",async (req, res)=>{
    let {username,email, password,name,age} = req.body;

    let user = await userModel.findOne({ email });
    if (user) return res.status(400).send("User already exists");

    bcrypt.genSalt(10,(err, salt)=>{
        bcrypt.hash(password, salt, async(err, hash)=>{
           let user = await userModel.create({
                name,
                age,
                username,
                email,
                password: hash
            })

            let token = jwt.sign({email: email, userid: user._id},"shhhh");
            res.cookie("token", token)
            res.redirect("/login")
        })
    })
})




                // Login
app.get("/login",(req,res)=>{
    res.render("login")
})

app.post("/login",async (req, res)=>{
    let {email, password} = req.body;

    let user = await userModel.findOne({ email });
    if (!user) return res.status(400).send("User not found");

    bcrypt.compare(password, user.password, (err, result)=>{
        if (result) {
            let token = jwt.sign({email: email, userid: user._id},"shhhh");
            res.cookie("token", token)
            res.redirect("/profile")
        } else {
            res.status(400).send("Invalid credentials")
        }
    })
})


app.post("/posts",isLoggedIn, async(req,res)=>{
    let user = await userModel.findOne({email: req.user.email})
    let {content} = req.body;
    let post = await postModel.create({
        user: user._id,
        content
    });
    user.posts.push(post._id);
    await user.save();

    res.redirect("/profile")
})

                    // isLoggedIn middleware
function isLoggedIn(req, res, next) {
    if (!req.cookies.token) {
        return res.send("You are not logged in");
    }
    try {
        let data = jwt.verify(req.cookies.token, "shhhh");
        req.user = data;
        next();
    } catch (err) {
        return res.status(401).send("Invalid or expired token");
    }
}


            // Profile route
app.get("/profile",isLoggedIn, async(req,res)=>{
//   res.send("Welcome to your profile page, " + req.user.email)
let user = await userModel.findOne({email: req.user.email})
await user.populate("posts");
res.render("profile", { user })
})


        // Like a post route
app.get("/like/:id",isLoggedIn, async(req,res)=>{
let post = await postModel.findOne({_id: req.params.id}).populate("user");
if (post.likes.indexOf(req.user.userid) === -1) {
    post.likes.push(req.user.userid);
}
else{
    post.likes.splice(post.likes.indexOf(req.user.userid), 1);
}
await post.save();

res.redirect("/profile")
})

// app.post("/posts/:post._Id/delete", isLoggedIn, async (req, res) => {
//     let { postId } = req.params;
//     let post = await postModel.findByIdAndDelete(postId);
//     res.redirect("/profile");
// });


            // Delete a post route
app.get("/posts/:id/delete", isLoggedIn, async (req, res) => {
    let { id } = req.params;
    await postModel.findByIdAndDelete(id);
    await userModel.updateOne({ email: req.user.email }, { $pull: { posts: id } });
    res.redirect("/profile");
});

  
         // Edit a post route
app.get("/edit/:id",isLoggedIn, async(req,res)=>{
let post = await postModel.findOne({_id: req.params.id}).populate("user");

res.render("edit", { post })
})


        // Update a post route
app.post("/update/:id",isLoggedIn, async(req,res)=>{
let post = await postModel.findOneAndUpdate({_id: req.params.id}, { content: req.body.content });

res.redirect("/profile")
})




        // upload route

app.get("/file_route",isLoggedIn, async(req,res)=>{
    res.render("file")
})


app.post("/upload_file", isLoggedIn, upload.single("image"), async(req, res) => {
    // Redirect back to profile after the file is saved
    console.log("File uploaded:", req.file);
    res.redirect("/profile");
});






            // Logout route
app.get("/logout",(req,res)=>{
    res.cookie("token", "")
    res.redirect("/login")
})

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});