import asyncio,sys,glob,os
from playwright.async_api import async_playwright
async def m(fs):
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',args=['--allow-file-access-from-files'])
        for f in fs:
            pg=await b.new_page()
            await pg.goto('file://'+os.path.abspath(f)); await pg.wait_for_timeout(300)
            ov=await pg.evaluate("[...document.querySelectorAll('.q,.opts')].filter(e=>e.scrollWidth>e.clientWidth+1).length")
            out=f[:-5]+'.pdf'
            await pg.pdf(path=out,format='A4',print_background=True,prefer_css_page_size=True,display_header_footer=True,header_template='<span></span>',footer_template='<div style="width:100%;text-align:center;font-size:7px;color:#9aa6bf;font-family:sans-serif;letter-spacing:.08em">SAY &amp; SHINE PHONICS · 제작: 스텔라원장 · <span class=pageNumber></span>/<span class=totalPages></span></div>'); await pg.close()
            import pypdf; n=len(pypdf.PdfReader(out).pages)
            print(os.path.basename(out),'pages',n,'overflow',ov)
        await b.close()
asyncio.run(m(sys.argv[1:]))
