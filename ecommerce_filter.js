module.exports=function isEcom(u,h){
if(!u)return false;u=u.toLowerCase();
const bad=['facebook','instagram','reddit','tiktok','pinterest','quora','news','amazon','ebay'];
if(bad.some(b=>u.includes(b)))return false;
if(h){
const t=h.toLowerCase();
const ind=['add to cart','collections','products','shopify','woocommerce','buy now'];
if(ind.some(i=>t.includes(i)))return true;
}
return u.includes('/products')||u.includes('/collections')||u.includes('/shop')||u.includes('/store');
};