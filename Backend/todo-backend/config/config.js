const mongoose = require('mongoose')

mongoose.connect(process.env.MONGO_URI).then(()=>{
    console.log('Database connect')
}).catch((err)=>{
    console.log("Database err: ", err);
})