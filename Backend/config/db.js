const mongoose = require('mongoose');
const connectionString = "mongodb+srv://nitin:1730804_26@cluster0.jhv1hcq.mongodb.net/?appName=Cluster0";
console.log(connectionString)

const connectDb = () => {
    mongoose.connect(connectionString);
    const db = mongoose.connection;
    db.on("error", () => {
        console.log("An error occured");
    })
    db.once("open", () => {
        console.log("Connected succefully with db");
    })
}
// connectDb();

module.exports = connectDb;