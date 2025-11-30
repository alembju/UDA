const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const bodyParser = require('body-parser')
const multer  = require('multer')
// const paypal = require('paypal-rest-sdk');
const nodemailer = require("nodemailer");
const dotenv = require("dotenv");
const bcrypt = require('bcrypt')
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const ImagesMondel = require('./model/imageDetails')
require("dotenv").config();
const port = process.env.PORT || 8000;

const path= require('path')
const app = express();
app.use(cors())
//app.use(logger);
app.use(express.json());
app.use(bodyParser.json())

app.use("/CustomerHouse_carta", express.static("CustomerHouse_carta"));
app.use("/HouseImage",express.static("HouseImage"));
app.use("/Images", express.static("Images"));
app.use("/Tenant_Id", express.static("Tenant_Id"));


// Connect MongoDB
//  mongoose.connect(process.env.MONGO_URL , { useNewUrlParser: true, useUnifiedTopology: true })
mongoose.connect(process.env.MONGO_URL)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err))


// mongoose.connect(MONGO_URL, {
//   connectTimeoutMS: 60000,
//   socketTimeoutMS: 60000,
// });

dotenv.config();



cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});



///////////////////////////////////////////////////Paypal payment method//////////////
// paypal.configure({
//   "mode":'sandbox',
//   "client_id": "BAJRJC9A5ZKE4",
//   "client_secret": '',
// });


// app.get('/', (req, res) => {
//   res.send('Hello World!');
// })


// app.post('/payment', async (req, res) => {

//   try {

    
//       let create_payment_json = {
//           "intent": "sale",
//           "payer": {
//               "payment_method": "paypal"
//           },
//           "redirect_urls": {
//               "return_url": "http://localhost:5000/success",
//               "cancel_url": "http://localhost:5000/failed"
//           },
//           "transactions": [{
//               "item_list": {
//                   "items": [{
//                       "name": "item",
//                       "sku": "item",
//                       "price": "1.00",
//                       "currency": "USD",
//                       "quantity": 1
//                   }]
//               },
//               "amount": {
//                   "currency": "USD",
//                   "total": "1.00"
//               },
//               "description": "This is the payment description."
//           }]
//       };


//       await paypal.payment.create(create_payment_json, function (error, payment) {
//               if(error) {
//                   console.log(error);
//                   throw error;
//               } else {
//                   console.log(payment);

//                   let data = payment
//                   res.json(data);
//               }

//       })

      
//   } catch (error) {
//       console.log(error);
//   }
// })


// app.get('/success', async (req, res) => {
//   try {
//       console.log(req.query);

//       const payerId = req.query.PayerID;
//       const paymentId = req.query.paymentId;

//       const express_checkout_json = {
//           "payer_id": payerId,
//           "transactions": [{
//               "amount": {
//                   "currency": "USD",
//                   "total": "1.00"
//               },
//               "description": "This is the payment description."
//           }]
//       }

//       paypal.payment.execute(paymentId, express_checkout_json, function (error, payment){
//           if(error) {
//               console.log(error);
//               return res.redirect("http://localhost:5173/failed")
//           } else {

//               const response = JSON.stringify(payment);
//               const ParsedResponse = JSON.parse(response);

//               console.log(ParsedResponse);

//               return res.redirect("http://localhost:5173/success")
              
//           }
//       })




//   } catch (error) {
//       console.log(error);
//   }
// })


// app.get('/failed', async (req, res) => {

//   return res.redirect("http://localhost:5173/failed")
// })
// ///////////////////////////////////////////////////end of Paypal payment method//////////////
///////////////////////////multer attached file for email/////////////
const Emailstorage = multer.diskStorage({
  destination:function(req, file, cb){
      cb(null,('./image'));
  },
  Attachedfilename:function(req,file,cb){
      const name = Date.now()+'-'+file.originalname;
      cb(null,name);
  }
});

const attached = multer({storage: Emailstorage });
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_MAIL, // generated ethereal user
    pass: process.env.SMTP_PASSWORD, // generated ethereal password
  },
})
app.post("/Esend", attached.single("file"), async(req, res) =>{
  const { Title,email,messages} = req.body;
  //const fileName = req.file.filename;
  const file= req.file;
  console.log(Title,email, messages,file);

  const mailOptions = {
    from: process.env.SMTP_MAIL,
    to: email,
    subject: Title,
    text: messages,
    html: `<p>email:${email}</p><p>Subject:${Title}</p><p>messages: ${messages}</p>`,
    attachement: [
      {   // utf-8 string as an attachment
          fileAttachedfilenamename: file,
          content: 'hello world!'
      },]
    
  };
  await transporter.sendMail(mailOptions)
}); 



//////////////////////////contact us  email/////////////
const Emailstorages = multer.diskStorage({
  destination:function(req, file, cb){
      cb(null,('./EmailDoc'));
  },
  ContactUsfilename:function(req,file,cb){
      const name = Date.now()+'-'+file.originalname;
      cb(null,name);
  }
});

const attacheds = multer({ Emailstorage:Emailstorages });
const transporters = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_MAIL, // generated ethereal user
    pass: process.env.SMTP_PASSWORD, // generated ethereal password
  },
})
app.post("/ContactUs", attacheds.single("document"), async(req, res) =>{
  const { Title,email,messages,filePath= path.join(__dirname,'./EmailDoc')} = req.body;
  const file= req.file;
  console.log(Title,email, messages,file,filePath);

  const mailOptions = {
    from: process.env.SMTP_MAIL,
    to:  "alem845070@gmail.com",
    subject: Title,
    text: messages,
    html: `<p>email:${email}</p><p>Subject:${Title}</p><p>messages: ${messages}</p>`,
    attachement:  [
      {   
        ContactUsfilename: file,
          path: filePath
      }
  ]
  };
  await transporter.sendMail(mailOptions, function(error, info){
    if(error){
        console.log(error);
    }
    else{
        console.log('Mail sent successfully:- ', info.reponse);
    }
}); 
    
}); 

///////////////////////////////////////////////////Contact us email end/////////////////////
const Image = multer.diskStorage({
  // destination: './public/uploads',
  filename: function (req, file, cb) {
    cb(
      null,
      file.fieldname + "-" + Date.now() + path.extname(file.originalname)
    );
  },
});


// require("./model/imageDetails");
// const ImagesMondel = mongoose.model("imageDetails");
const uploadBanner = multer({ storage: Image });

app.post("/MainImage", uploadBanner.single("file"), async (req, res) => {
  //  console.log("This is my file ",req.file)
  const file = req.file.path;
  const { Title, Description } = req.body;
  const {originalname} = req.file;

  const cloudinaryResponse = await cloudinary.uploader.upload(file, {
    folder: "UDABanerImage",
    resource_type: "auto"
  });
try {

  const savetoDb = await ImagesMondel.create({
    Title,
    Description,
    filename:originalname,
    public_id: cloudinaryResponse.public_id,
    imgUrl: cloudinaryResponse.secure_url,
  });
 
  res.send({ status: "ok" });
    } catch (error) {
      res.json({ status: error });
    }
});
///////////////get image for insert image/////////
app.get('/Baner', async (req, res) => {
  try {
    const posts = await ImagesMondel.find().sort({ _id: -1 });
    res.json(posts);
  } catch (err) {
    res.status(500).json({ error: 'Could not retrieve posts' });
  }
});


app.get("/get-image", async (req, res) => {
  try {
    ImagesMondel.find({}).then((data) => {
      res.send({ status: "ok", data: data });
    });
  } catch (error) {
    res.json({ status: error });
  }
});
///////////////get image for Photo slide/////////
app.get("/get-imageID", async (req, res) => {
  try {
    ImagesMondel.find({}).then((data) => {
      res.send({ status: "ok", data: data });
    });
  } catch (error) {
    res.json({ status: error });
  }
});

///////////////////////////////////IRB Login back end/////////////////////////////////////////////

require("./model/LoginIRB");
  const LoginIRB = mongoose.model("IRBUsers");

app.post('/LoginIRB', async (req, res) => {
  try {
      const { username, password } = req.body
      const user = await LoginIRB .findOne({ username })
      if (!user) {
          return res.status(401).json({ error: 'Invalid credentials'})
      }
      const isPasswordValid = await bcrypt.compare(password, user.password)
      if(!isPasswordValid) {
          return res.status(401).json({ error: 'Invalid credentials' })
      }
      const token = jwt.sign({ userId: user._id }, SECRET_KEY, { expiresIn: '1hr' })
      res.json({ message: 'Login successful' })
  } catch (error) {
      res.status(500).json({ error: 'Error logging in' })
  }
})

/////////////////////////////////////////IRB Sighen up/registration back end///////////
app.post("/SighnupIRB", async (req, res) => {
  const { name,Lname,email,username,password,roles } = req.body;

  const encryptedPassword = await bcrypt.hash(password, 10);
  try {
    const oldUser = await LoginIRB.findOne({ email });

    if (oldUser) {
      return res.json({ error: "User Exists" });
    }
    await LoginIRB.create({
      name,
      Lname,
      email,
      username,
      password: encryptedPassword,
      roles,
    });
    res.send({ status: "ok" });
  } catch (error) {
    res.send({ status: "error" });
  }
}); 


//multer------------------------------------------------------------
  //////////////////////////////////////////////////////////////
//const multer = require("multer");

// const HouseImage = multer.diskStorage({
//     destination: function (req, file, cb) {
//       cb(null, "../Client/src/images");
//     },
//     filename: function (req, file, cb) {
//       const uniqueSuffix = Date.now();
//       cb(null, uniqueSuffix + file.originalname);
//     },
//   });
  

//   const uploadImag = multer({ storage: HouseImage });
 
//   app.post("/upload-image", uploadImag.single("file"), async (req, res) => {
//     console.log(req.file);
//     const Title = req.body.Title;
//     const price = req.body.price;
//     const rating = req.body.rating;
//     const HousefileName = req.file.filename;
//     try {
//       await ProductsMondel.create({Title:Title,price:price,rating:rating,pdf: HousefileName});
//       res.send({ status: "ok" });
//     } catch (error) {
//       res.json({ status: error });
//     }
//   });



app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error", details: err.message });
});

// app.get('/api/*', (req, res) => {
//   res.sendFile(path.join(__dirname, 'client/src', 'index.html'));
// });

// io.on('connection', (socket) => {
//   console.log('a user connected');
// });
app.listen(8000, () => {
  console.log("Server is running on port 8000");
});