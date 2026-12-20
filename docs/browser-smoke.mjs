// Run after npm run build. Uses a fresh real MongoDB for reproducible UI testing.
import { chromium } from 'playwright-core';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { once } from 'node:events';
import assert from 'node:assert/strict';
import { createApp } from '../server/src/app.js';
import Drawing from '../server/src/models/Drawing.js';
import { samples } from '../server/src/sample.js';

let mongo, server, browser;
try {
  mongo = await MongoMemoryServer.create({instance:{args:['--nounixsocket','--setParameter','diagnosticDataCollectionEnabled=false']}});
  await mongoose.connect(mongo.getUri());
  await Drawing.init();
  await Drawing.insertMany(samples);
  server=createApp().listen(0,'127.0.0.1');
  await once(server,'listening');
  const url='http://127.0.0.1:'+server.address().port;
  browser=await chromium.launch({
    headless:true,
    executablePath:process.env.CHROME_PATH || undefined,
    args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-proxy-server', ...(process.env.CHROME_EXTRA_ARGS||'').split(' ').filter(Boolean)]
  });
  const page=await browser.newPage({viewport:{width:1536,height:960},deviceScaleFactor:1});
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.goto(url);
  await page.getByRole('button',{name:'Level 2 beam connections'}).waitFor();
  assert.equal(await page.locator('tbody tr').count(),8);
  await page.screenshot({path:'docs/dashboard.png',fullPage:true});
  await page.getByRole('button',{name:'Board',exact:true}).click();
  assert.equal(await page.locator('.board-card').count(),8);
  await page.screenshot({path:'docs/board.png',fullPage:true});
  await page.getByRole('button',{name:'List',exact:true}).click();

  await page.getByRole('textbox',{name:'Search drawings'}).fill('anchor');
  assert.equal(await page.locator('tbody tr').count(),1);
  await page.getByRole('button',{name:'Clear filters'}).click();
  await page.getByLabel('Filter by priority').selectOption('High');
  assert.equal(await page.locator('tbody tr').count(),3);
  await page.getByRole('button',{name:'Clear filters'}).click();

  await page.getByRole('button',{name:'New drawing',exact:true}).click();
  await page.getByLabel('Drawing number').fill('TEST-1');
  await page.getByLabel('Drawing title').fill('Browser smoke drawing');
  await page.locator('#field-project').fill('QA Project');
  await page.getByLabel('Assigned to').fill('QA Engineer');
  await page.getByLabel('Due date').fill('2027-01-15');
  await page.screenshot({path:'docs/create-drawing.png'});
  await page.getByRole('button',{name:'Create drawing',exact:true}).click();
  await page.getByRole('button',{name:'Browser smoke drawing'}).waitFor();
  assert.equal(await Drawing.countDocuments({number:'TEST-1'}),1);
  await page.reload();
  await page.getByRole('button',{name:'Browser smoke drawing'}).waitFor();

  await page.getByRole('button',{name:'Edit TEST-1'}).click();
  await page.getByLabel('Status',{exact:true}).selectOption('Issued');
  await page.getByRole('button',{name:'Save changes'}).click();
  await page.getByRole('status').waitFor();
  assert.equal((await Drawing.findOne({number:'TEST-1'})).status,'Issued');
  await page.getByRole('button',{name:'New drawing',exact:true}).click();
  await page.getByLabel('Drawing number').fill('test-1');
  await page.getByLabel('Drawing title').fill('Duplicate');
  await page.locator('#field-project').fill('QA Project');
  await page.getByRole('button',{name:'Create drawing',exact:true}).click();
  await page.getByRole('alert').waitFor();
  assert.match(await page.getByRole('alert').innerText(),/already exists/);
  await page.getByRole('button',{name:'Cancel',exact:true}).click();

  await page.getByRole('button',{name:'Delete TEST-1'}).click();
  await page.getByRole('button',{name:'Delete drawing',exact:true}).click();
  await page.getByRole('button',{name:'Browser smoke drawing'}).waitFor({state:'detached'});
  assert.equal(await Drawing.countDocuments({number:'TEST-1'}),0);

  await page.getByRole('button',{name:'Dismiss notification'}).click();
  await page.setViewportSize({width:390,height:844});
  await page.waitForTimeout(350);
  await page.screenshot({path:'docs/mobile.png'});
  const widths=await page.evaluate(()=>({body:document.body.scrollWidth, viewport:innerWidth}));
  assert.ok(widths.body<=widths.viewport,'Mobile viewport should not have page-wide overflow');
  await page.getByRole('button',{name:'Open navigation'}).click();
  await page.getByRole('button',{name:'Overdue',exact:false}).first().click();
  assert.equal(await page.locator('tbody tr').count(),1);
  assert.deepEqual(errors,[]);
  console.log('Browser smoke passed: list, board, search, filter, create, reload persistence, edit, duplicate rejection, delete, mobile navigation.');
} finally {
  if(browser)await browser.close();
  if(server)await new Promise(resolve=>server.close(resolve));
  await mongoose.disconnect();
  if(mongo)await mongo.stop();
}
