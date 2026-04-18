let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
const $ = id => document.getElementById(id);

function totals(data=transactions){let income=0, expense=0; data.forEach(t=>t.type==='income'?income+=t.amount:expense+=t.amount); return {income, expense, balance: income-expense};}
function save(){localStorage.setItem('transactions', JSON.stringify(transactions));}

const form=$('transaction-form');
if(form){
 form.addEventListener('submit', e=>{
  e.preventDefault();
  transactions.push({text:$('text').value, amount:+$('amount').value, date:$('date').value, category:$('category').value, type:$('type').value});
  save(); render(); form.reset(); alert('Saved ✅');
 });
}

function render(){
 const t=totals();
 if($('income')) $('income').textContent=t.income;
 if($('expense')) $('expense').textContent=t.expense;
 if($('balance')) $('balance').textContent=t.balance;

 const list=$('list');
 if(list){
  list.innerHTML='';
  transactions.forEach((tr,i)=>{
   const li=document.createElement('li');
   li.innerHTML=`${tr.date} | ${tr.text} | ${tr.category} | ₹${tr.amount} (${tr.type})`;
   list.appendChild(li);
  });
 }

 const mp=$('monthPicker');
 if(mp){
  const month=mp.value || new Date().toISOString().slice(0,7);
  mp.value=month;
  const filtered=transactions.filter(t=>t.date.startsWith(month));
  const mt=totals(filtered);
  $('monthIncome').textContent=mt.income;
  $('monthExpense').textContent=mt.expense;
  $('monthSavings').textContent=mt.balance;
  mp.onchange=render;
 }

 const spent = transactions.filter(t=>t.type==='expense').reduce((a,b)=>a+b.amount,0);
 if($('budgetSpent')) $('budgetSpent').textContent=spent;
 const budget = +localStorage.getItem('budget') || 0;
 if($('budgetValue')) $('budgetValue').textContent=budget;
 if($('budgetStatus')) $('budgetStatus').textContent = spent>budget && budget>0 ? `Exceeded by ₹${spent-budget}` : 'Within budget';

 const saveBudgetBtn = $('saveBudgetBtn');
 if(saveBudgetBtn){
   saveBudgetBtn.onclick=()=>{localStorage.setItem('budget',$('budgetInput').value); render();};
 }

 const canvas = $('expenseChart');
 if(canvas && window.Chart){
   const cats={};
   transactions.filter(t=>t.type==='expense').forEach(t=>cats[t.category]=(cats[t.category]||0)+t.amount);
   new Chart(canvas,{type:'pie',data:{labels:Object.keys(cats),datasets:[{data:Object.values(cats)}]}});
 }
}
render();