const crypto = require("crypto");
//node.js buil in module for secure random generation
function generateOTP(){
    const code = crypto.randomInt(10000, 100000).toString();
    const codeexpires = Date.now() + (5 * 60 * 1000);// 5 min, 60 convert minutes to seconds, 1000 converts seconds to milliseconds
    return{
        code, codeexpires
    };
}
module.exports = generateOTP;