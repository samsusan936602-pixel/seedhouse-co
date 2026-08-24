taskkill /F /IM node.exe 2>$null
Start-Sleep -Seconds 5
Start-Process -FilePath "node" -ArgumentList "node_modules/next/dist/bin/next","dev","-p","3210" -WindowStyle Hidden -WorkingDirectory "D:\site-factory\sites\site-010-garden-seeds\nextjs"
Start-Sleep -Seconds 60
node -e "const http=require('http');const req=http.get({hostname:'127.0.0.1',port:3210,path:'/',timeout:120000},res=>{let d='';res.on('data',c=>d+=c);res.on('end',()=>{console.log('HOME:',res.statusCode);process.exit(0);})});req.on('timeout',()=>{console.log('TIMEOUT');req.destroy();process.exit(1);});req.on('error',e=>{console.log('ERROR:',e.message);process.exit(1);});"
