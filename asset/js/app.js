const todoform = document.getElementById('todoform')
const titlecontrol = document.getElementById('title')
const userIdcontrol = document.getElementById('userId')
const taskcontrol = document.getElementById('task')
const addtodo = document.getElementById('addtodo')
const updatetodo = document.getElementById('updatetodo')
const todocontainer = document.getElementById('todocontainer')
const spinner = document.getElementById('spinner')
const cl = console.log

let todoArr=[]

let base_url='https://todo-promise-gen-default-rtdb.asia-southeast1.firebasedatabase.app/'

let todo_url = `${base_url}/todos.json`

function snackbar(msg,icon){
    Swal.fire({
        title:msg,
        icon:icon,
        timer:3000

    })
}

function makeapicall(methodname,api_url,body=null){
    return new Promise((resolve,reject)=>{
        spinner.classList.remove('d-none')
        let xhr= new XMLHttpRequest()
        xhr.open(methodname,api_url)
        xhr.send(body ? JSON.stringify(body) : null)
        xhr.onload = function(){
            if(xhr.status >= 200 && xhr.status <= 299){
                let res= JSON.parse(xhr.response)
                resolve(res)
            }else{
                reject(xhr)
            }

        }
        xhr.onerror = function(){
            snackbar(xhr)
        }
    })
}

function fetchtodo(){
    makeapicall('GET',todo_url)
    .then(res=>{
        for (const key in res) {
          res[key].id = key
          todoArr.unshift(res[key])            
        }
        createtodo(todoArr)

    })
    .catch(err=>{
        snackbar(err)
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })
}
fetchtodo()

function completeIcon(status){
    if(status.toString() === 'true'){
        return `<i type="button" class="fa-solid fa-check fa-2x text-success" onclick='onIconChange(this)'></i>`
    }else{
        return `<i type="button" class="fa-solid fa-xmark fa-2x text-danger" onclick='onIconChange(this)'></i>`
    }
}

function onIconChange(ele){
    if(ele.classList.contains('fa-check')){
        ele.classList.replace('fa-check','fa-xmark');
        ele.classList.replace('text-success','text-danger')
        taskcontrol.value="false"
    }else{
        ele.classList.replace('fa-xmark','fa-check')
        ele.classList.replace('text-danger','text-success')
        taskcontrol.value="true"
    }
}

function createtodo(arr){
todoArr=arr
let result =''
arr.forEach((t,i)=>{
    result += `
     <tr id="${t.id}">
                                        <td>${todoArr.length-i}</td>
                                        <td>${t.userId}</td>
                                        <td>${t.title}</td>
                                        <td>${completeIcon(t.completed)}</td>
                                        <td><i class="fa-solid fa-pencil fa-2x text-danger" onclick="onedit('${t.id}')"></i></td>
                                        <td><i class="fa-solid fa-delete-left fa-2x text-success" onclick="onremove('${t.id}')"></i></td>
                                    </tr>
    `
})
todocontainer.innerHTML=result


}

function onsubmit(eve){
 eve.preventDefault()

 let new_todo={
    userId:userIdcontrol.value,
    title:titlecontrol.value,
    completed:taskcontrol.value
 }
 makeapicall('POST',todo_url,new_todo)
 .then(res=>{
    new_todo.id=res.name
    todoArr.push(new_todo)
    cl(new_todo)
    createsingletodo(new_todo)
    snackbar('The new Todo is Added Successfully','success') 
})
.catch(err=>{
    snackbar(err)
})
.finally(()=>{
    spinner.classList.add('d-none')
})

}

function createsingletodo(obj){
    let tr= document.createElement('tr')
    tr.id=obj.id
    tr.innerHTML=`<td>${todoArr.length}</td>
                                        <td>${obj.userId}</td>
                                        <td>${obj.title}</td>
                                        <td>${completeIcon(obj.completed)}</td>
                                        <td><i class="fa-solid fa-pencil fa-2x text-danger" onclick="onedit('${obj.id}')"></i></td>
                                        <td><i class="fa-solid fa-delete-left fa-2x text-success" onclick="onremove('${obj.id}')"></i></td>
    
    
    `
    todocontainer.prepend(tr)
    todoform.reset()

}

function onedit(id){
    let edit_id = id
    localStorage.setItem('edit_id',edit_id)
    let edit_url = `${base_url}/todos/${edit_id}.json`
makeapicall('GET',edit_url)
.then(res=>{
     
        titlecontrol.value = res.title
        userIdcontrol.value = res.userId
        taskcontrol.value = res.completed.toString()

        addtodo.classList.add('d-none')
        updatetodo.classList.remove('d-none')
    
})
.catch(err=>{
    snackbar(err)
})
.finally(()=>{
    spinner.classList.add('d-none')
})
}

function onupdate(){
    let update_id = localStorage.getItem('edit_id')
    let update_url = `${base_url}/todos/${update_id}.json`
    let update_obj={
    title:titlecontrol.value,
     userId:userIdcontrol.value,
    completed:taskcontrol.value,
    id:update_id
    }
    makeapicall('PATCH',update_url,update_obj)
    .then(res=>{
        let tr= document.getElementById(update_obj.id).children
       tr[1].innerHTML = update_obj.userId;
       tr[2].innerHTML = update_obj.title;
       tr[3].innerHTML = completeIcon(update_obj.completed);
       todoform.reset()

        addtodo.classList.remove('d-none')
        updatetodo.classList.add('d-none')
        snackbar('The Todo list is updated successfully','success')
    })
    .catch(err=>{
        snackbar(err)
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })

}

function onremove(id){
    let remove_id =id
    let remove_url = `${base_url}/todos/${remove_id}.json`
    Swal.fire({
  title: "Are you sure?",
  text: "You won't be able to revert this!",
  icon: "warning",
  showCancelButton: true,
  confirmButtonColor: "#3085d6",
  cancelButtonColor: "#d33",
  confirmButtonText: "Yes, delete it!"
}).then((result)=>{
    if(result.isConfirmed){
 makeapicall('DELETE',remove_url)
    .then(res=>{
        
        let tr= document.getElementById(remove_id)
        todoArr = todoArr.filter(todo => todo.id !== remove_id);
       createtodo(todoArr)

        snackbar('The Todo list is deleted successfully','success')
    })
    .catch(err=>{
        snackbar(err)
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })
    }
})
   
}

todoform.addEventListener('submit',onsubmit)
updatetodo.addEventListener('click',onupdate)