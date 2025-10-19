const mongoose = require("mongoose");

const ImageDetailsScehma= new mongoose.Schema({
  Title:String,  
  Description:String,
  public_id:String,
  imgUrl:String
  })
const ImagesDescriptionMondel = mongoose.model("ImageDescription" , ImageDetailsScehma)
module.exports = ImagesDescriptionMondel

