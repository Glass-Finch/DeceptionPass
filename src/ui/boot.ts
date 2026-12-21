const go = async () => { const m = await import('./main'); await m.start(); };
void go();
