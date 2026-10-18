// Fixed upstream; this route never accepts an arbitrary destination.
export default async function handler(req,res){
 const action=String(req.query.action||'');
 if(!['save','upload','download','inbox','export'].includes(action)){res.status(404).json({error:'Ruta no válida'});return}
 if(!['GET','POST'].includes(req.method)){res.status(405).end();return}
 const upstream=new URL('https://elisabethtchana.com/api/radiografia/'+action);
 for(const key of ['id','file','offset'])if(typeof req.query[key]==='string')upstream.searchParams.set(key,req.query[key]);
 const headers={};
 for(const key of ['authorization','x-radiografia-sync','origin'])if(typeof req.headers[key]==='string')headers[key]=req.headers[key];
 let body;
 if(req.method==='POST'){headers['content-type']='application/json';body=typeof req.body==='string'?req.body:JSON.stringify(req.body);if(!body||body.length>4400000){res.status(413).json({error:'Archivo demasiado grande: máximo 3 MB'});return}}
 try{
 const response=await fetch(upstream,{method:req.method,headers,body,signal:AbortSignal.timeout(25000),redirect:'error'});
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
 for(const key of ['content-type','content-disposition'])if(response.headers.has(key))res.setHeader(key,response.headers.get(key));
 res.status(response.status).send(Buffer.from(await response.arrayBuffer()));
 }catch{res.status(503).json({error:'No se ha podido conectar. Tu copia local se conserva; vuelve a intentarlo.'})}
}
