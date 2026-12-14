import type {Product,Store} from '../types';
import {getNextPurchaseDate} from '../utils/localFeatures';

export function ConsumerInsights({store,products}:{store:Store;products:Product[]}){
  const history=store.consumptionHistory??[];
  const now=new Date();
  const thirtyDaysAgo=now.getTime()-30*24*60*60*1000;
  const totals=new Map<string,{name:string;unit:string;quantity:number}>();
  history.filter(record=>new Date(record.consumedAt).getTime()>=thirtyDaysAgo).forEach(record=>{
    const key=`${record.productName} · ${record.unit}`;
    const current=totals.get(key)??{name:record.productName,unit:record.unit,quantity:0};
    current.quantity+=record.quantity;
    totals.set(key,current);
  });
  const chart=[...totals.values()].sort((a,b)=>b.quantity-a.quantity).slice(0,6);
  const maxQuantity=Math.max(1,...chart.map(item=>item.quantity));
  const productNames=[...new Set(history.map(record=>record.productName))];
  const reminders=productNames.map(productName=>{
    const date=getNextPurchaseDate(history,productName);
    const latest=history.filter(record=>record.productName===productName)
      .reduce((a,b)=>a.consumedAt>b.consumedAt?a:b);
    return date?{productName,date,latest}:null;
  }).filter((item):item is NonNullable<typeof item>=>item!==null)
    .sort((a,b)=>a.date.getTime()-b.date.getTime());

  return (
    <section className="card insights-card" aria-labelledby="insights-title">
      <p className="eyebrow">Seu histórico</p>
      <h2 id="insights-title">Consumo e próxima compra</h2>
      <p className="muted-text">Estimativas calculadas a partir das quantidades e intervalos que você registra.</p>
      <h3>Consumo registrado nos últimos 30 dias</h3>
      {chart.length===0
        ? <p className="muted-text">Registre o consumo nos itens para começar a montar seu histórico.</p>
        : <div className="consumption-chart" role="img" aria-label="Gráfico de consumo por produto nos últimos 30 dias">
          {chart.map(item=><div className="chart-row" key={`${item.name}-${item.unit}`}>
            <span>{item.name} · {item.unit}</span>
            <div className="chart-track"><div style={{width:`${Math.max(4,item.quantity/maxQuantity*100)}%`}}/></div>
            <strong>{item.quantity}</strong>
          </div>)}
        </div>}
      <h3>Quando comprar novamente</h3>
      {reminders.length===0
        ? <p className="muted-text">Ainda não há datas estimadas de reposição.</p>
        : <ul className="reminder-list">{reminders.map(item=>{
          const days=Math.ceil((item.date.getTime()-now.getTime())/(24*60*60*1000));
          const inList=products.some(product=>product.name===item.productName);
          return <li key={item.productName} className={days<=0?'reminder-due':''}>
            <div><strong>{item.productName}</strong><span>Consumiu {item.latest.quantity} {item.latest.unit} · {inList?'na lista atual':'fora da lista atual'}</span></div>
            <strong>{days<=0?'Já pode repor':`Em ${days} dia(s)`}</strong>
          </li>;
        })}</ul>}
      <h3>Registros recentes</h3>
      {history.length===0
        ? <p className="muted-text">Nenhum consumo registrado.</p>
        : <ul className="consumption-history">{[...history].sort((a,b)=>b.consumedAt.localeCompare(a.consumedAt)).slice(0,8).map(record=>
          <li key={record.id}><span>{record.productName} · {record.quantity} {record.unit}</span><time dateTime={record.consumedAt}>{new Date(record.consumedAt).toLocaleDateString('pt-BR')}</time></li>
        )}</ul>}
    </section>
  );
}
