import {test,expect} from '@playwright/test';

test('apply a finish from Math and change it in FX',async ({page,isMobile})=>{
  const errors=[];
  page.on('pageerror', e=>errors.push(e.message));
  await page.goto('/',{waitUntil:'domcontentloaded'});
  await page.locator('.engine-grid').getByRole('button',{name:'Opal Knot'}).click();
  await page.getByRole('button',{name:/Try Abalone/}).click();
  if(isMobile)await page.locator('.mobile-controls').getByRole('button',{name:'Effects',exact:true}).click();
  const fx=page.locator('.effects-workbench');
  await fx.getByRole('searchbox').fill('mercury wells');
  await fx.locator('.effect-card-open').filter({hasText:'Liquid Cut'}).click();
  await expect(fx.getByRole('button',{name:'Abalone'})).toHaveAttribute('aria-pressed','true');
  await fx.getByRole('button',{name:'Knife pleats'}).click();
  const strength=fx.getByRole('slider',{name:'Liquid Cut strength'});
  await expect(strength).toHaveValue('79');
  await fx.getByRole('button',{name:'Turn off Liquid Cut'}).click();
  await expect(strength).toHaveValue('0');
  await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('glitch-draft'))?.state?.engine)).toBe(23);
  expect(errors).toEqual([]);
});
