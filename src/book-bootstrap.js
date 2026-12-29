    window.exportLedger=buildBackupPayload;
    window.editFromCalendar=(id, month, finish)=>openEditModal(id, {month, finish});
    window.normalizeBackup=p=>{
      if(p.backupVersion!==undefined&&p.backupVersion!==1)throw Error('지원하지 않는 버전');
      validateImportPayload(p);
      const raw=p.categories??p.expenseSubCategories;
      if(!raw)throw Error('카테고리 누락');
      const categories=sanitizeCategoriesList(raw);
      const months={};
      const total=b=>Object.values(b).reduce((sum,n)=>sum+Number(n),0);
      for(const [k,m] of Object.entries(p.months)){
        if(m.transactions.some(t=>!Number.isSafeInteger(Number(t.amount))||!t.date?.startsWith(k+'-')))throw Error('금액 또는 날짜 확인');
        const converted=sanitizeMonth(m,k,categories);
        const before=total(m.budgetsById||m.budgets||{});
        if(!Number.isSafeInteger(before)||total(converted.budgetsById)!==before)throw Error('예산 불일치');
        months[k]=converted;
      }
      const plan=p.fixedPlan||p.planDetails;
      const clean=createCleanInitialState();
      const next={...clean,months,categories,activeMonth:Object.hasOwn(months,p.activeMonth)?p.activeMonth:Object.keys(months).sort().at(-1),
        txDateSortOrder:p.txDateSortOrder==='asc'?'asc':'desc',
        selectedCompareMonths:Array.isArray(p.selectedCompareMonths)?p.selectedCompareMonths.filter(k=>typeof k==='string'&&Object.hasOwn(months,k)):null,
        uiState:{...sanitizeUiState(p.uiState),sheetSettingsOpen:false},
        fixedPlan:plan?{expectedIncome:Number(plan.expectedIncome||0),notesText:String(plan.notesText??''),breakdownRows:sanitizeFixedPlanRows(plan.breakdownRows)}:clean.fixedPlan};
      validateImportPayload(next);
      const ids=[...categories,...Object.values(months).flatMap(m=>m.transactions),...next.fixedPlan.breakdownRows.flatMap(r=>[r,...r.items])];
      if(ids.some(x=>!/^[a-zA-Z0-9_.:-]{1,150}$/.test(x.id)))throw Error('ID');
      return next;
    };
    // Only a blank account gets the starter list. Import and existing books
    // keep their original IDs, groups, order, icons and budgets.
    function starterBook(){
      const empty=createCleanInitialState();
      const groups=[
        ['생활비', ['food','식비','meal'], ['cafe','카페·간식','cup'], ['home','생필품','soap']],
        ['교통', ['bus','대중교통','bus'], ['taxi','택시','taxi']],
        ['고정비', ['phone','통신비','phone'], ['subscription','구독','play']],
        ['여가', ['hobby','취미','palette'], ['culture','문화생활','ticket']],
        ['쇼핑', ['clothes','의류','shirt'], ['shopping','기타 쇼핑','bag']],
        ['저축', ['savings','저축·적금','coin']],
        ['기타', ['other','기타 지출','gift']],
      ];
      empty.categories=groups.flatMap(([group,...items],groupOrder)=>
        items.map(([id,label,itemIcon],order)=>({
          id:'starter_'+id,label:'['+group+'] '+label,groupOrder,order,itemIcon,defaultBudget:0
        })));
      empty.months[empty.activeMonth]=createEmptyMonth(empty.activeMonth,empty.categories);
      return empty;
    }
    const initial=lab.start(createSampleState(),starterBook());
    if (!lab.restored && Object.hasOwn(initial.months,getCurrentMonthKey()))
      initial.activeMonth=getCurrentMonthKey();
    appState=initial;
    txDateSortOrder=initial.txDateSortOrder;
    selectedCompareMonths=appState.selectedCompareMonths;
    recalculateAll();
    window.bookReady=true;
