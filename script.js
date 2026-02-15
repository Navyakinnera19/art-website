let cart=[];
let menuOpen=false;

function openLogin(){
document.getElementById("loginPopup").style.display="flex";
}

function loginUser(){
let u=document.getElementById("username").value;
let p=document.getElementById("password").value;

if(u!=="" && p!==""){
document.getElementById("landingPage").style.display="none";
document.getElementById("loginPopup").style.display="none";
document.querySelector(".header").style.display="flex";
document.querySelector(".products").style.display="grid";
}else{
alert("Enter details");
}
}

function toggleMenu(){
document.getElementById("sidebar").style.left=menuOpen?"-200px":"0";
menuOpen=!menuOpen;
}

function addToCart(name,price,image){
let item=cart.find(p=>p.name===name);
if(item)item.qty++;
else cart.push({name,price,image,qty:1});
updateCartCount();
}

function updateCartCount(){
let count=0;
cart.forEach(i=>count+=i.qty);
document.getElementById("cartCount").innerText=count;
}

function goToCart(){
document.getElementById("shopSection").style.display="none";
document.getElementById("cartPage").style.display="block";
displayCart();
}

function goBack(){
document.getElementById("shopSection").style.display="grid";
document.getElementById("cartPage").style.display="none";
}

function displayCart(){
let container=document.getElementById("cartContainer");
container.innerHTML="";
let total=0;

cart.forEach(item=>{
total+=item.price*item.qty;
container.innerHTML+=`
<div>
<img src="${item.image}" width="80">
<p>${item.name}</p>
<p>₹${item.price}</p>
<button onclick="changeQty('${item.name}',-1)">-</button>
${item.qty}
<button onclick="changeQty('${item.name}',1)">+</button>
<button onclick="removeItem('${item.name}')">Remove</button>
</div>`;
});
document.getElementById("cartTotal").innerText=total;
}

function changeQty(name,delta){
let item=cart.find(p=>p.name===name);
item.qty+=delta;
if(item.qty<=0)cart=cart.filter(p=>p.name!==name);
updateCartCount();
displayCart();
}

function removeItem(name){
cart=cart.filter(p=>p.name!==name);
updateCartCount();
displayCart();
}

function clearCart(){
cart=[];
updateCartCount();
displayCart();
}

function filterCategory(category){
let cards=document.querySelectorAll(".card");
cards.forEach(card=>{
if(category==="all"||card.getAttribute("data-category")===category)
card.style.display="block";
else
card.style.display="none";
});
}

function searchProducts(){
let term=document.getElementById("searchInput").value.toLowerCase();
let cards=document.querySelectorAll(".card");
cards.forEach(card=>{
let name=card.querySelector("p").innerText.toLowerCase();
card.style.display=name.includes(term)?"block":"none";
});
}
