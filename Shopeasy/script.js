const products = [
  {id:1,name:"Wireless Headphones",category:"Electronics",price:1499,old:1999,emoji:"🎧",tag:"Bestseller",tone:"#edf0e9"},
  {id:2,name:"Smart Watch",category:"Electronics",price:2199,old:2799,emoji:"⌚",tag:"Popular",tone:"#eef0f4"},
  {id:3,name:"Everyday Backpack",category:"Fashion",price:999,old:1299,emoji:"🎒",tag:"New",tone:"#f4eee7"},
  {id:4,name:"Classic Sneakers",category:"Fashion",price:1799,old:2299,emoji:"👟",tag:"Bestseller",tone:"#f1eee8"},
  {id:5,name:"Ceramic Coffee Mug",category:"Home",price:349,old:499,emoji:"☕",tag:"",tone:"#f4ece8"},
  {id:6,name:"Table Lamp",category:"Home",price:899,old:1199,emoji:"💡",tag:"New",tone:"#f2f0e4"},
  {id:7,name:"Skincare Essentials",category:"Beauty",price:699,old:899,emoji:"🧴",tag:"Popular",tone:"#f5e9e9"},
  {id:8,name:"Daily Care Kit",category:"Beauty",price:549,old:699,emoji:"🫧",tag:"",tone:"#eaf0ee"},
  {id:9,name:"The Art of Thinking",category:"Books",price:399,old:499,emoji:"📚",tag:"Reader's pick",tone:"#eee9df"},
  {id:10,name:"Desk Organizer",category:"Home",price:449,old:599,emoji:"🗂️",tag:"",tone:"#ecefe9"},
  {id:11,name:"Bluetooth Speaker",category:"Electronics",price:1299,old:1599,emoji:"🔊",tag:"Popular",tone:"#ececf2"},
  {id:12,name:"Cotton T-shirt",category:"Fashion",price:599,old:799,emoji:"👕",tag:"New",tone:"#f0eee8"}
];

let activeCategory = "All";
let searchTerm = "";
let cart = JSON.parse(localStorage.getItem("shopeasy-cart") || "[]");
const grid = document.getElementById("productGrid");
const money = n => "₹" + n.toLocaleString("en-IN");

function renderProducts(){
  const shown = products.filter(p =>
    (activeCategory === "All" || p.category === activeCategory) &&
    (p.name.toLowerCase().includes(searchTerm) || p.category.toLowerCase().includes(searchTerm))
  );
  document.getElementById("resultText").textContent = `${shown.length} product${shown.length===1?"":"s"} found`;
  grid.innerHTML = shown.length ? shown.map(p => `
    <article class="product-card">
      <div class="product-image" style="--tone:${p.tone}">
        ${p.tag ? `<span class="tag">${p.tag}</span>` : ""}
        <span class="product-emoji" role="img" aria-label="${p.name}">${p.emoji}</span>
      </div>
      <div class="product-info">
        <p class="product-category">${p.category}</p><h3>${p.name}</h3>
        <div class="price-row"><div><span class="price">${money(p.price)}</span><span class="old-price">${money(p.old)}</span></div>
        <button class="add-button" data-add="${p.id}">+ Add</button></div>
      </div>
    </article>`).join("") : `<div class="empty-state"><h3>No products found</h3><p>Try another search or category.</p></div>`;
}

function saveCart(){ localStorage.setItem("shopeasy-cart", JSON.stringify(cart)); renderCart(); }
function addToCart(id){
  const item = cart.find(x=>x.id===id);
  if(item) item.qty++; else cart.push({id,qty:1});
  saveCart(); showToast("Added to your cart");
}
function renderCart(){
  const count = cart.reduce((sum,x)=>sum+x.qty,0);
  const subtotal = cart.reduce((sum,x)=>sum+products.find(p=>p.id===x.id).price*x.qty,0);
  document.getElementById("cartCount").textContent = count;
  document.getElementById("cartSubtotal").textContent = money(subtotal);
  const container = document.getElementById("cartItems");
  if(!cart.length){container.innerHTML='<div class="cart-empty">Your cart is empty.<br>Find something you love!</div>';return;}
  container.innerHTML = cart.map(item=>{
    const p=products.find(x=>x.id===item.id);
    return `<div class="cart-line"><div class="cart-thumb">${p.emoji}</div><div><h4>${p.name}</h4><small>${money(p.price)}</small><div class="quantity"><button data-qty="${p.id}" data-change="-1" aria-label="Decrease quantity">−</button><span>${item.qty}</span><button data-qty="${p.id}" data-change="1" aria-label="Increase quantity">+</button></div></div><button class="remove-button" data-remove="${p.id}">Remove</button></div>`;
  }).join("");
}
function openCart(){document.getElementById("cartDrawer").classList.add("open");document.getElementById("overlay").classList.add("show");document.getElementById("cartDrawer").setAttribute("aria-hidden","false");}
function closeCart(){document.getElementById("cartDrawer").classList.remove("open");document.getElementById("overlay").classList.remove("show");document.getElementById("cartDrawer").setAttribute("aria-hidden","true");}
let toastTimer;
function showToast(message){const toast=document.getElementById("toast");toast.textContent=message;toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),2200);}

grid.addEventListener("click",e=>{const btn=e.target.closest("[data-add]");if(btn)addToCart(Number(btn.dataset.add));});
document.getElementById("filterRow").addEventListener("click",e=>{
  const btn=e.target.closest("[data-category]");if(!btn)return;
  activeCategory=btn.dataset.category;
  document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===btn));
  renderProducts();
});
document.querySelector(".category-nav").addEventListener("click",e=>{
  const link=e.target.closest("[data-category]");if(!link)return;
  activeCategory=link.dataset.category;
  document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x.dataset.category===activeCategory));
  renderProducts();
});
document.getElementById("searchForm").addEventListener("submit",e=>{e.preventDefault();searchTerm=document.getElementById("searchInput").value.trim().toLowerCase();renderProducts();document.getElementById("products").scrollIntoView();});
document.getElementById("openCart").addEventListener("click",openCart);
document.getElementById("closeCart").addEventListener("click",closeCart);
document.getElementById("overlay").addEventListener("click",closeCart);
document.getElementById("cartItems").addEventListener("click",e=>{
  const qty=e.target.closest("[data-qty]"), remove=e.target.closest("[data-remove]");
  if(qty){const id=Number(qty.dataset.qty),item=cart.find(x=>x.id===id);item.qty+=Number(qty.dataset.change);if(item.qty<=0)cart=cart.filter(x=>x.id!==id);saveCart();}
  if(remove){cart=cart.filter(x=>x.id!==Number(remove.dataset.remove));saveCart();}
});
document.getElementById("checkoutButton").addEventListener("click",()=>{
  if(!cart.length){showToast("Your cart is empty");return;}
  alert("Thank you for trying ShopEasy! This is a student demo. No payment has been taken.");
  cart=[];saveCart();closeCart();
});
document.getElementById("newsletterForm").addEventListener("submit",e=>{e.preventDefault();e.target.reset();showToast("Thanks for subscribing! (Demo)");});
document.getElementById("loginForm").addEventListener("submit",e=>{e.preventDefault();document.getElementById("loginMessage").textContent="Welcome! This is a front-end demo sign-in.";e.target.reset();});
renderProducts();renderCart();
