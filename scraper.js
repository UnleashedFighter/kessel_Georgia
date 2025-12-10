const axios=require('axios');require('dotenv').config();
module.exports=async function search(q){
const key=process.env.GOOGLE_CSE_KEY,cx=process.env.GOOGLE_CSE_CX;
try{
const r=await axios.get('https://www.googleapis.com/customsearch/v1',{params:{key,cx,q,num:10}});
return (r.data.items||[]).map(i=>({name:i.title||'N/A',website:i.link||'',snippet:i.snippet||''}));
}catch(e){return[];}};