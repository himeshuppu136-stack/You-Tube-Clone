const asyncHandeler=(fn)=>{
    return (req,res,next)=>{
        Promise.resolve(fn(req, res, next)).catch((err) => next(err))
    }
}
export {asyncHandeler};
/*
    This looks like this 
    const function(fn){
        return function xyz(req,res,next)=>{
            fn(req,res,next)
        }
    }
*/