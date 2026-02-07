export default function(err,req,res,next){
    console.log(err);
    if(!err.isOperational){
        return  res.status(500).json({
        success : false,
        message : "Internal Server Error"
        });
    }
    else {
        return res.status(err.statusCode || 500).json({
        success : false,
        message : err.message || "Internal Server Error"
        });
    }
}