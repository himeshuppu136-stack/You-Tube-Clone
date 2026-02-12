//Multer is a Node.js middleware used with Express to handle file uploads
import multer from "multer";

const storage=multer.diskStorage({
    destination: function(req,file,cb){
        cb(null,"./public/temp")
    },
    filename: function(req,file,cb){
        cb(null,`${Date.now()}-${file.originalname}`)
    }
})

export const upload=multer({storage});