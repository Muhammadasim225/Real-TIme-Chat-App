const {google}=require('googleapis');
const GOOGLE_CLIENT_SECRET=process.env.GOOGLE_CLIENT_SECRET;
const GOOGLE_CLIENT_ID=process.env.GOOGLE_CLIENT_ID;

const oauth2client = new google.auth.OAuth2(
    GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET,
    "postmessage" // Ensure this matches your frontend redirect URI
);

module.exports = { oauth2client };