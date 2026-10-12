import { configured,payments } from '../lib/payments/runtime.mjs';
if(!configured())throw new Error('Payment configuration unavailable');
try {
  const result=await payments().processEvents();
  console.log(JSON.stringify({checkedAt:new Date().toISOString(),events:result.events}));
}finally{payments().close();}
