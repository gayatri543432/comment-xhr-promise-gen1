const cl= console.log;

const commentForm=document.getElementById('commentForm');
const nameControl=document.getElementById('name');
const bodyControl=document.getElementById('body');
const emailControl=document.getElementById('email');
const postIdControl=document.getElementById('postId');
const addBtn=document.getElementById('addBtn');
const updateBtn=document.getElementById('updateBtn');
const commentContainer=document.getElementById('commentContainer');
const spinner=document.getElementById('spinner');

let commentArr=[]

let BASE_URL='https://jsonplaceholder.typicode.com'
let POST_URL=`${BASE_URL}/comments`

function snackBar(msg,i){
    Swal.fire({
        title:msg,
        icon:i,
        timer:3000
    })
}

function tooltips(){
  $('[data-toggle="tooltip"]').tooltip()

}
function makeApiCall(method,api_url,body=null){
    return new Promise((resolve,reject)=>{
        let xhr=new XMLHttpRequest()
        xhr.open(method,api_url)
        xhr.setRequestHeader("Content-Type", "application/json");
        xhr.send(body?JSON.stringify(body):null)
        xhr.onload=function(){
            if(xhr.status>=200 && xhr.status<=299){
                let res=JSON.parse(xhr.response)
                resolve(res)
            }else{
                let err = xhr.response
                    reject(err)
            }
        }
        xhr.onerror = function () {
        reject("Network Error");
    }
        })
}

function fetchComments(){
    spinner.classList.remove('d-none');
    makeApiCall('GET',POST_URL,null)
        .then(res=>{
            createCards(res)
        }
        )
        .catch(err=>snackBar(err,'error'))
        .finally(()=>spinner.classList.add('d-none'))
}
fetchComments()

function createCards(arr){
    let res=''
    arr.forEach(c=>{
        res+=`<div class="col-md-3 mt-5" id="${c.id}">
                <div class="card h-100">
                    <div class="card-header" data-toggle="tooltip" data-placement="top" title="${c.name}">
                        <h3>${c.name}</h3>
                    </div>
                    <div class="card-body">
                        <b>${c.email}</b>
                        <p>${c.body}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <i class="fa-solid fa-pen-to-square fa-2x text-primary"
                        onclick="onEdit(this)"></i>
                        <i class="fa-solid fa-trash-can  fa-2x text-danger"
                        onclick="onRemove(this)"></i>
                    </div>
                </div>
             </div>`
    })
    commentContainer.innerHTML=res;
    tooltips()
}

function onSubmit(ele){
    ele.preventDefault()
    let new_obj={
        name:nameControl.value ,
        email:emailControl.value,
        body:bodyControl.value,
        postId:postIdControl.value
    }
    spinner.classList.remove('d-none')
    makeApiCall('POST',POST_URL,new_obj)
        .then(res=>createSingleCard(res))
        .catch(err=>snackBar(err,'error'))
        .finally(()=>spinner.classList.add('d-none'))
}
function createSingleCard(res){

    let card=document.createElement('div')
    card.id=res.id
    card.className="col-md-3 mt-5"
    card.innerHTML=`<div class="card h-100">
                    <div class="card-header" data-toggle="tooltip" data-placement="top" title="${res.name}">
                        <h3>${res.name}</h3>
                    </div>
                    <div class="card-body">
                        <b>${res.email}</b>
                        <p>${res.body}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <i class="fa-solid fa-pen-to-square fa-2x text-primary"
                        onclick="onEdit(this)"></i>
                        <i class="fa-solid fa-trash-can  fa-2x text-danger"
                        onclick="onRemove(this)"></i>
                    </div>
                </div>`

                commentContainer.prepend(card);
                commentForm.reset()
                tooltips()
                snackBar(`create new Comment with Id ${card.id} successfully`,'success')
}

function onRemove(ele){

        Swal.fire({
        title: "Are you sure?",
        text: "You won't be able to revert this!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, delete it!"
        }).then((result) => {
        if (result.isConfirmed) {
             let remove_id=ele.closest('.col-md-3').id
             let remove_url=`${POST_URL}/${remove_id}`
             spinner.classList.remove('d-none')
            makeApiCall('DELETE',remove_url,null)
                .then(()=>{
                     ele.closest('.col-md-3').remove();
                    snackBar(`The comment with Id ${remove_id} removed successfully`,'success')
                })
                .catch(err=>snackBar(err,'error'))
                .finally(()=>spinner.classList.add('d-none'))
            
        }
        });
}

function onEdit(ele){
    spinner.classList.remove('d-none')
    let edit_id=ele.closest('.col-md-3').id
    localStorage.setItem('edit_id',edit_id)
    let edit_url=`${BASE_URL}/comments/${edit_id}`

    makeApiCall('GET',edit_url,null)
        .then(res=>{
            nameControl.value=res.name;
            emailControl.value=res.email;
            bodyControl.value=res.body;
            postIdControl.value=res.postId;

            commentForm.scrollIntoView({
                behavior:'smooth',
                block:'center'
            })

            addBtn.classList.add('d-none')
            updateBtn.classList.remove('d-none')

        })
        .catch(err=>snackBar(err,'error'))
        .finally(()=>
            spinner.classList.add('d-none')
        )
}

function onUpdate(){
        spinner.classList.remove('d-none')
        let update_id= localStorage.getItem('edit_id')
        let update_url=`${POST_URL}/${update_id}`
        let updated_obj={
            name:nameControl.value ,
            email:emailControl.value,
            body:bodyControl.value,
            postId:postIdControl.value,
            id:update_id
        }

        makeApiCall('PATCH',update_url,updated_obj)
            .then(res=>{
                let div=document.getElementById(update_id)
                div.querySelector('.card-body b').innerHTML=res.email;
                div.querySelector('.card-body p').innerHTML=res.body;
                let cardHeader = div.querySelector('.card-header');
                let heading = cardHeader.querySelector('h3');

                heading.innerHTML = res.name;
                cardHeader.setAttribute('title', res.name);

                $('[data-toggle="tooltip"]').tooltip('dispose');
                tooltips();
                div.classList.add('bg')
                div.scrollIntoView({
                    behavior:'smooth',
                    block:'center'
                })

                setTimeout(() => {
                div.classList.remove('bg')
                    
                }, 3000);
                commentForm.reset()
            addBtn.classList.remove('d-none')
            updateBtn.classList.add('d-none')   
            snackBar(`Comment ${update_id} updated successfully`, 'success');            
            })
            .catch(err => snackBar(err, 'error'))
            .finally(() => spinner.classList.add('d-none'))


}
commentForm.addEventListener('submit',onSubmit)
updateBtn.addEventListener('click',onUpdate)