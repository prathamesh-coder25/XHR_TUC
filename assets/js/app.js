let cl = console.log;

const ProductContainer = document.getElementById('ProductContainer');
const ProductForm = document.getElementById('ProductForm');

const titleControl = document.getElementById('title');
const imgControl = document.getElementById('img');
const desciptionControl = document.getElementById('desciption');
const categoryControl = document.getElementById('category');
const priceControl = document.getElementById('price');

const AddProductBtn = document.getElementById('AddProductBtn');
const UpdateProductBtn = document.getElementById('UpdateProductBtn');

const BASE_URL = `https://fakestoreapi.com`;
const PRODUCTS_URL = `${BASE_URL}/products`;

function snackBar(msg, icon){
Swal.fire({
title: msg,
icon: icon,
timer:2000
})
}

function MakeApiCall(method, url, body, cb){

let xhr = new XMLHttpRequest();

xhr.open(method,url,true);

xhr.setRequestHeader('Content-type','application/json');

xhr.send(body);

xhr.onload=function(){

if(xhr.status>=200 && xhr.status<300){

let res = JSON.parse(xhr.response);

if(method === "POST"){

let post = {...JSON.parse(body),...res};

cb(post);
ProductForm.reset();
return;
}

if(method === "PUT"){

cb(JSON.parse(body));
return;
}

cb(res);

}else{
snackBar("API Error","error")
}

}

}

MakeApiCall("GET",PRODUCTS_URL,null,CreateProductCard)

function CreateProductCard(products){

let result = "";

products.forEach(prod=>{

result += `

<div class="col-md-4 mb-4" id="${prod.id}">

<div class="card h-100">

<img src="${prod.image}" class="card-img-top product-img">

<div class="card-body">

<h5>${prod.title}</h5>

<p>${prod.description}</p>

<h6 class="text-muted">${prod.category}</h6>

<div class="d-flex justify-content-between">

<h6 class="text-success">$${prod.price}</h6>

<p>⭐ ${prod.rating?.rate || 0}</p>

</div>

</div>

<div class="card-footer">

<button onclick="onEdit(this)" class="btn btn-primary btn-sm">Edit</button>

<button onclick="onRemove(this)" class="btn btn-danger btn-sm">Delete</button>

</div>

</div>

</div>

`
})

ProductContainer.innerHTML = result;

}

function onProductSubmit(e){

e.preventDefault();

let obj = {

title:titleControl.value,
image:imgControl.value,
description:desciptionControl.value,
category:categoryControl.value,
price:priceControl.value

}

MakeApiCall("POST",PRODUCTS_URL,JSON.stringify(obj),CreateSingleProductCard)

}

function CreateSingleProductCard(obj){

let col = document.createElement('div');

col.className="col-md-4 mb-4";
col.id=obj.id;

col.innerHTML=`

<div class="card h-100">

<img src="${obj.image}" class="card-img-top product-img">

<div class="card-body">

<h5>${obj.title}</h5>

<p>${obj.description}</p>

<h6>${obj.category}</h6>

<h6 class="text-success">$${obj.price}</h6>

</div>

<div class="card-footer">

<button onclick="onEdit(this)" class="btn btn-primary btn-sm">Edit</button>

<button onclick="onRemove(this)" class="btn btn-danger btn-sm">Delete</button>

</div>

</div>

`

ProductContainer.prepend(col);

snackBar("Product Added","success")

}

function onEdit(ele){

let id = ele.closest('.col-md-4').id;

localStorage.setItem("EDIT_ID",id);

let url = `${BASE_URL}/products/${id}`;

MakeApiCall("GET",url,null,PatchDataInForm)

}

function PatchDataInForm(obj){

titleControl.value=obj.title;
imgControl.value=obj.image;
desciptionControl.value=obj.description;
categoryControl.value=obj.category;
priceControl.value=obj.price;

AddProductBtn.classList.add('d-none');
UpdateProductBtn.classList.remove('d-none');

}

function onProductUpdate(){

let id = localStorage.getItem("EDIT_ID");

let obj={

title:titleControl.value,
image:imgControl.value,
description:desciptionControl.value,
category:categoryControl.value,
price:priceControl.value

}

let url=`${BASE_URL}/products/${id}`;

MakeApiCall("PUT",url,JSON.stringify(obj),UpdateProductCard)

}

function UpdateProductCard(obj){

let id = localStorage.getItem("EDIT_ID");

let card = document.getElementById(id);

card.querySelector('h5').innerText=obj.title;
card.querySelector('img').src=obj.image;
card.querySelector('p').innerText=obj.description;
card.querySelector('h6').innerText=obj.category;
card.querySelector('.text-success').innerText="$"+obj.price;

ProductForm.reset();

AddProductBtn.classList.remove('d-none');
UpdateProductBtn.classList.add('d-none');

snackBar("Product Updated","success")

}

function onRemove(ele){

let id = ele.closest('.col-md-4').id;

Swal.fire({

title:"Delete product?",
showCancelButton:true,
confirmButtonText:"Delete"

}).then(res=>{

if(res.isConfirmed){

localStorage.setItem("REMOVE_ID",id);

let url=`${BASE_URL}/products/${id}`;

MakeApiCall("DELETE",url,null,removeCardFromUI)

}

})

}

function removeCardFromUI(){

let id = localStorage.getItem("REMOVE_ID");

document.getElementById(id).remove();

snackBar("Product Deleted","success")

}

ProductForm.addEventListener('submit',onProductSubmit);
UpdateProductBtn.addEventListener('click',onProductUpdate);
