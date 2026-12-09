function getRandomRgbColor() {
  const r = Math.floor(Math.random() * 255);
  const g = Math.floor(Math.random() * 255);
  const b = Math.floor(Math.random() * 255);
  return `rgb(${r}, ${g}, ${b})`;
}

function getRandomRgbaColor(alpha = 0.5) {
  const r = Math.floor(Math.random() * 255);
  const g = Math.floor(Math.random() * 255);
  const b = Math.floor(Math.random() * 255);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function capitalize(str) {
    if (!str) return ''; // Optional safety check for empty strings
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function getImageDimensions(path) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      resolve({
        width: img.naturalWidth,
        height: img.naturalHeight
      });
    };
    img.onerror = (err) => reject(err);
    img.src = path;
  });
}

function backForm() {
  confirmModal.hide();
  inputModal.show();
}

function submitJoin() {
  confirmModal.hide();
  gasJoinMember();
}

function submitTopUp() {
  confirmModal.hide();
  gasTopUp();
}

function submitOrder() {
  confirmModal.hide();
  gasOrder();
}

function submitEnquiry() {
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  var input = document.getElementById('mem_enq_input').value;
  if (emailRegex.test(input)) {
    var topup_code = window.btoa(input);
    sessionStorage.setItem('topup_code', topup_code);
    gasMemberEnquiry(topup_code);
  }else{
    alert('Invalid Email');
    member = null;
    createMemEnquiryView();
  }
}

function completeMemOper() {
  confirmModal.hide();
  createScanView();
}

function completeOrder() {
  confirmModal.hide();
  createScanView();
}

function getPrefHotOnlyList() {
  var userinfo = getUserInfo();

  Object.keys(coffeeList).forEach(k => {
    if (!coffeeList[k].opt.hasOwnProperty('opt_ice')) {
      prefHotOnlyList.push(k);
    }
  });
}

function selectOrderFlag(flag) {
  o_flag = flag;
  createShopOrdersView();
}

function selectMenuType(mtype) {
  selected_menu_type = mtype;
  alertModal.hide();
  createUseVoucherView();
}

function selectPref() {
  // orderForm.coffee_pref=(orderForm.coffee_pref=='H' && !prefHotOnlyList.includes(orderForm.coffee_id))?'C':'H';
  orderForm.coffee_pref=(orderForm.coffee_pref=='H' && getDefaultOpt().hasOwnProperty('opt_ice'))?'C':'H';
  var btn = document.getElementById('btn_coffee_pref');
  if (orderForm.coffee_pref=='H') {
    btn.innerHTML='熱 Hot';
    btn.classList.remove('btn-primary');
    btn.classList.add('btn-danger');
  }
  if (orderForm.coffee_pref=='C') {
    btn.innerHTML='凍 Cold';
    btn.classList.add('btn-primary');
    btn.classList.remove('btn-danger');
  }
  setOptInput();
}

function selectTopUp() {
  var select = document.getElementById('input_top_up');
  var item = select.value;
  memForm.item=item;
  memForm.desc=ptlist[item].desc;
  memForm.pt=ptlist[item].default_pt;
  memForm.remarks=ptlist[item].remarks;

  var new_desc = document.getElementById('input_top_up_remarks');
  if (ptlist[item].remarks) {
    new_desc.setAttribute('required','true');
    new_desc.removeAttribute('disabled');
  }else{
    new_desc.value = null;
    new_desc.setAttribute('disabled', 'disabled'); 
  }

  var pt = document.getElementById('input_top_up_pt');
  pt.value = ptlist[item].default_pt;

  pt.setAttribute('required','true');
}

function selectCoffee() {
  var select = document.getElementById('input_select_coffee');
  var id = select.value;
  setDefaultOderForm(id);
  setOptInput();
  if (selected_menu_type=='Beverage' && prefHotOnlyList.includes(id)) {
    selectPref();
  }
}

function tapOpt(value) {
  var optarr = value.split('|');
  orderForm.opt[optarr[0]] = optarr[1];
}

function setOptInput() {
  var opts = getDefaultOpt();
  var coffee_opt_input = document.getElementById('coffee_opt_input');
  var html = '';
  for (var opt in opts) {
    if ((opt=='opt_ice' && orderForm.coffee_pref=='C') || opt!='opt_ice') {
      html += '<div class="btn-group my-3" role="group" aria-label="Small button group" id="'+opt+'">';


    for (var i = 0; i < opts[opt].choice_list.length; i++) {
      orderForm.opt[opt] = coffeeList[orderForm.coffee_id].opt[opt].default;
      var optid = opt+'_'+i;
      var value = opt+'|'+i;
      var label_arr = opts[opt].choice_list[i].replace(/\s/, "||__||").split("||__||");
      var label = label_arr[0]+'<br>'+label_arr[1];
      html += '  <input type="radio" class="btn-check" name="'+opt+'" id="'+optid+'" autocomplete="off" onclick="tapOpt(&#39;'+value+'&#39;)" '+(orderForm.opt[opt]==i?'checked':'')+'>';
      html += '  <label class="btn btn-outline-secondary" for="'+optid+'"><small><small><small>'+label+'</small></small></small></label>';
    }
    }else{
      delete orderForm.opt.opt_ice;
    }


    html += '</div><br>';
  }
  coffee_opt_input.innerHTML = html;
}

function setDefaultOderForm(cid) {
  var userinfo = getUserInfo();
  if (userinfo.menu) {
    coffeeList = userinfo.menu;
    if (coffeeList.hasOwnProperty(cid)) {
      orderForm.coffee_id = cid;
      var d_opt = coffeeList[cid].opt;
      orderForm.opt = null;
      for (var o in d_opt) {
        if (!orderForm.opt) {
          orderForm.opt = {};
        }
        orderForm.opt[o] = d_opt[o].default;
      }
    }
  }
}

function getDefaultOpt() {
  var cid = orderForm.coffee_id;
  var userinfo = getUserInfo();
  var opt = {};
  if (userinfo.menu) {
    coffeeList = userinfo.menu;
    if (coffeeList.hasOwnProperty(cid)) {
      var opt = coffeeList[cid].opt;
    }
  }
  return opt;
}

function calcPoints() {
  var cid = orderForm.coffee_id;
  var userinfo = getUserInfo();
  var useCoupon = (selected_menu_type == 'Beverage' && userinfo.available_coupons > 0) ? document.getElementById('useCoupon').checked : false;
  var points = useCoupon ? 0 : coffeeList[cid].points;
  var userinfo = getUserInfo();
  if (userinfo.add_on) {
    var arr = [];
    Object.keys(userinfo.add_on).forEach(key => {
      if (userinfo.add_on[key].active) {
        var add_on = document.getElementById(key).checked;
        points += add_on ? userinfo.add_on[key].points : 0;
        if (add_on) {
          arr.push(key);
        }
      }
    });
    if (arr.length>0) {
      orderForm.add_on = arr;
    }else{
      delete orderForm.add_on; 
    }
  }

  if (selected_menu_type == 'Beverage') {
    var byoc = document.getElementById('byoc').checked;
    orderForm.byoc = byoc;
    orderForm.useCoupon = useCoupon;
  }

  var pt_label = document.getElementById('calcPoints');
  pt_label.innerHTML = points;

  var confirmOrderBtn = document.getElementById('confirmOrderBtn');

  if (points > userinfo.points) {
    pt_label.classList.add('text-danger');
    confirmOrderBtn.disabled = true;
  }else{
    pt_label.classList.remove('text-danger');
    confirmOrderBtn.disabled = false;
  }
}

function submitConfigEdit(ind) {
  var ind_arr = ind.split('|');
  var item = ind_arr[0];
  var index = ind_arr[1];
  input_config = null;
  if (item == 'menu') {
    input_config = {};
    input_config.item = item;
    input_config.id = (index=='new') ? 'new' : a_config[item][index].number;
    var value = ((index=='new') ? '' : a_config[item][index].number)+'|';
    value += document.getElementById('e_config_name').value+'|';
    value += document.getElementById('e_config_points').value+'|';
    value += document.getElementById('e_config_type').value+'|';
    value += document.getElementById('e_config_active').checked+'|';
    Object.keys(menu_opt).forEach(opt => {
      value += document.getElementById('e_config_'+opt).checked+'|';
    });
    if (value.endsWith('|')) {
      value = value.slice(0, -1);
    }
    input_config.value = value;
  }
  if (input_config) {
    gasEditConfig();
  }
}

function encodeFormStr() {
  var str = '';
  str += orderForm.ut + '|';
  str += orderForm.coffee_id + '|';
  str += orderForm.coffee_pref + '|';
  str += (orderForm.coffee_extra?'1':'0'+'|');
  str += (orderForm.byoc?'1':'0');
  return str;
}

function decodeForm(str) {
  var arr = str.split('|');
  var form = {'ut':arr[0],'coffee_id':arr[1],'coffee_pref':arr[2],'coffee_extra':(arr[3]=='1'?true:false),'byoc':(arr[4]=='1'?true:false)};
  return form;
}

function getCSSClassStr(key) {
  return key.split(' ');
}

function createCustomElement(ele, cssClassKey='') {
  var e = document.createElement(ele);
  if (cssClassKey != '') {
    let arr = cssClassKey.split(' ');
    for (i=0; i<arr.length; i++) {
      // alert(arr[i]);
      e.classList.add(...getCSSClassStr(arr[i]));
    }
    
  }
  
  return e;
}

function logout() {
  sessionStorage.clear();
  window.location.replace(YOUR_REDIRECT_URI);
}

// Function to generate a random state value
function generateCryptoRandomState() {
  const randomValues = new Uint32Array(2);
  window.crypto.getRandomValues(randomValues);
  // Encode as UTF-8
  const utf8Encoder = new TextEncoder();
  const utf8Array = utf8Encoder.encode(
    String.fromCharCode.apply(null, randomValues)
  );
  // Base64 encode the UTF-8 data
  return btoa(String.fromCharCode.apply(null, utf8Array))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function oauth2SignIn() {
  // create random state value and store in local storage
  var state = generateCryptoRandomState();
  sessionStorage.setItem('state', state);
  // Google's OAuth 2.0 endpoint for requesting an access token
  var oauth2Endpoint = 'https://accounts.google.com/o/oauth2/v2/auth';
  // Create element to open OAuth 2.0 endpoint in new window.
  var form = document.createElement('form');
  form.setAttribute('method', 'GET'); // Send as a GET request.
  form.setAttribute('action', oauth2Endpoint);
  // Parameters to pass to OAuth 2.0 endpoint.
  var params = {'client_id': YOUR_CLIENT_ID,
                'redirect_uri': YOUR_REDIRECT_URI,
                'scope': 'https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/userinfo.profile',
                'state': state,
                'include_granted_scopes': 'true',
                'response_type': 'token'};
  // Add form parameters as hidden input values.
  for (var p in params) {
    var input = document.createElement('input');
    input.setAttribute('type', 'hidden');
    input.setAttribute('name', p);
    input.setAttribute('value', params[p]);
    form.appendChild(input);
  }
  // Add form to page and submit it to open the OAuth 2.0 endpoint.
  document.body.appendChild(form);
  form.submit();
}


function getAllOrders() {
  
  var data = sessionStorage.getItem('allOrders');
  if (data == null) {
    return null;
  }else{
    var allOrders = JSON.parse(data);
    return allOrders;    
  }

}


function getMember() {
  
  var data = sessionStorage.getItem('member');
  if (data == null) {
    return null;
  }else{
    var member = JSON.parse(data);
    return member;    
  }

}


function getUserInfo() {
  
  var data = sessionStorage.getItem('userinfo');
  if (data == null) {
    return null;
  }else{
    var userinfo = JSON.parse(data);
    return userinfo;    
  }

}

function getScanData(data) {
  const dataStr = window.atob(data);
  const params = new URLSearchParams(dataStr);
  const obj = Object.fromEntries(params);
  switch (obj.act) {
  case 'user':
    var topup_code = window.btoa(obj.c);
    sessionStorage.setItem('topup_code', topup_code);
    gasMemberEnquiry(topup_code);
    break;
  case 'o':
    gasOrder(decodeForm(obj.c));
    break;
  default:
    // Code runs if no cases match
  }
}

async function gasRefresh() {
  on();
  inputModal.hide();
  var userinfo = getUserInfo();

  const payload = {
    action: 'mm',
    content: userinfo.ut,
    ut: userinfo.ut
  };

  try {
    const response = await fetch(GAS_URL, {
      method: 'POST',
      mode: 'cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8' 
      },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (data !== null) {
      if (data.status=='0') {
        sessionStorage.setItem('userinfo', JSON.stringify(data.res));
        var callback = sessionStorage.getItem('callback');
        window[callback](); 
      }
    }
    off();
  } catch (error) {
    console.error('Failed to read response:', error);
  }
}

async function gasMenu() {
  on();
  inputModal.hide();
  var userinfo = getUserInfo();

  const payload = {
    action: 'mm',
    content: userinfo.ut,
    ut: userinfo.ut
  };

  try {
    const response = await fetch(GAS_URL, {
      method: 'POST',
      mode: 'cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8' 
      },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (data !== null) {
      if (data.status=='0') {
        sessionStorage.setItem('userinfo', JSON.stringify(data.res));
        createBeforeUseVoucherView();
      }
    }
    off();
  } catch (error) {
    console.error('Failed to read response:', error);
  }
}

async function gasOrder(code) {
  on();
  inputModal.hide();
  var userinfo = getUserInfo();

  const payload = {
    action: 'order',
    content: JSON.stringify(orderForm),
    ut: userinfo.ut
  };

  try {
    const response = await fetch(GAS_URL, {
      method: 'POST',
      mode: 'cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8' 
      },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (data !== null) {
      if (data.status=='0') {
        sessionStorage.setItem('userinfo', JSON.stringify(data.res));
        createTxView();
      }else{
        createErrorView(data.error_msg);
      }
    }
    off();
  } catch (error) {
    console.error('Failed to read response:', error);
  }
}

async function gasCompleteOrder(code) {
  // on();
  // inputModal.hide();
  var userinfo = getUserInfo();

  const payload = {
    action: 'co',
    content: code,
    ut: userinfo.ut
  };

  try {
    const response = await fetch(GAS_URL, {
      method: 'POST',
      mode: 'cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8' 
      },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (data !== null) {
      if (data.status=='0') {
        sessionStorage.setItem('allOrders', JSON.stringify(data.res));
        createShopOrdersView();
      }else{
        createErrorView(data.error_msg);
      }
    }
    // off();
  } catch (error) {
    console.error('Failed to read response:', error);
  }
}

async function gasCancelOrder(code) {
  on();
  inputModal.hide();
  var userinfo = getUserInfo();

  const payload = {
    action: 'xo',
    content: code,
    ut: userinfo.ut
  };

  try {
    const response = await fetch(GAS_URL, {
      method: 'POST',
      mode: 'cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8' 
      },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (data !== null) {
      if (data.status=='0') {
        sessionStorage.setItem('allOrders', JSON.stringify(data.res));
        createShopOrdersView();
      }else{
        createErrorView(data.error_msg);
      }
    }
    off();
  } catch (error) {
    console.error('Failed to read response:', error);
  }
}

async function gasTopUp() {
  on();
  inputModal.hide();
  memForm.topup_code = sessionStorage.getItem('topup_code');
  var userinfo = getUserInfo();

  const payload = {
    action: 'topup',
    content: JSON.stringify(memForm),
    ut: userinfo.ut
  };

  try {
    const response = await fetch(GAS_URL, {
      method: 'POST',
      mode: 'cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8' 
      },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (data !== null) {
      if (data.status=='0') {
        member = data.res;
        createMemEnquiryView();
        createSuccessView();
      }else{
        createErrorView(data.error_msg);
      }
    }
    off();
  } catch (error) {
    console.error('Failed to read response:', error);
  }
}

async function gasMemberEnquiry(code) {
  var content = code;
  on();
  var userinfo = getUserInfo();

  const payload = {
    action: 'mem_enq',
    content: content,
    ut: userinfo.ut
  };

  try {
    const response = await fetch(GAS_URL, {
      method: 'POST',
      mode: 'cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8' 
      },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (data !== null) {
      if (data.status=='0') {
        member = data.res;
        createMemEnquiryView();
      }else{
        createErrorView(data.error_msg);
      }
    }
    off();
  } catch (error) {
    console.error('Failed to read response:', error);
  }
}

async function gasAdminConfig() {
  on();
  var userinfo = getUserInfo();
  
  const payload = {
    action: 'a_config',
    ut: userinfo.ut
  };

  try {
    const response = await fetch(GAS_URL, {
      method: 'POST',
      mode: 'cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8' 
      },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (data !== null) {
      if (data.status=='0') {
        a_config = data.res;
        if (a_config.menu_opt) {
          menu_opt = {};
          a_config.menu_opt.forEach(opt => {
            menu_opt[opt.option] = opt;
          });
        }
        createAdminOperView();
      }else{
        a_config = null;
        menu_opt = null;
        window.location.href = "index.html";
      }
    }
    off();
  } catch (error) {
    console.error('Failed to read response:', error);
  }
}

async function gasStat() {
  on();
  var userinfo = getUserInfo();

  const payload = {
    action: 'stat',
    ut: userinfo.ut
  };

  try {
    const response = await fetch(GAS_URL, {
      method: 'POST',
      mode: 'cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8' 
      },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (data !== null) {
      if (data.status=='0') {
        stat = data.res;
        createStatView();
      }else{
        alert(JSON.stringify(data,0,2));
        stat = null;
        window.location.href = "index.html";
      }
    }
    off();
  } catch (error) {
    console.error('Failed to read response:', error);
  }
}

async function gasGetAllOrders() {
  var userinfo = getUserInfo();

  const payload = {
    action: 'getorders',
    ut: userinfo.ut
  };

  try {
    const response = await fetch(GAS_URL, {
      method: 'POST',
      mode: 'cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8' 
      },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (data !== null) {
      if (data.status=='0') {
        sessionStorage.setItem('allOrders', JSON.stringify(data.res));
        createShopOrdersView();
      }
    }
  } catch (error) {
    console.error('Failed to read response:', error);
  }
}



async function gasAcceptOrder(code) {
  var userinfo = getUserInfo();

  const payload = {
    action: 'ao',
    content: code,
    ut: userinfo.ut
  };

  try {
    const response = await fetch(GAS_URL, {
      method: 'POST',
      mode: 'cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8' 
      },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (data !== null) {
      if (data.status=='0') {
        sessionStorage.setItem('allOrders', JSON.stringify(data.res));
        createShopOrdersView();
      }else{
        createErrorView(data.error_msg);
      }
    }
  } catch (error) {
    console.error('Failed to read response:', error);
  }
}


async function gasEditConfig(code) {
  on();
  inputModal.hide();
  var userinfo = getUserInfo();

  const payload = {
    action: 'e_config',
    content: JSON.stringify(input_config),
    ut: userinfo.ut
  };

  try {
    const response = await fetch(GAS_URL, {
      method: 'POST',
      mode: 'cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8' 
      },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (data !== null) {
      if (data.status=='0') {
        a_config = data.res;
        if (a_config.menu_opt) {
          menu_opt = {};
          a_config.menu_opt.forEach(opt => {
            menu_opt[opt.option] = opt;
          });
        }
        createAdminOperView();
      }else{
        createErrorView(data.error_msg);
      }
    }
    off();
  } catch (error) {
    console.error('Failed to read response:', error);
  }
}


async function gasLogin(access_token) {
  
  const payload = {
    action: 'login',
    token: access_token
  };

  try {
    const response = await fetch(GAS_URL, {
      method: 'POST',
      mode: 'cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8' 
      },
      body: JSON.stringify(payload)
    });
    const data = await response.json();

      if (data !== null) {
        if (data.status=='0') {
          window.history.pushState({}, document.title, "?");
          sessionStorage.setItem('userinfo', JSON.stringify(data.res));
          sessionStorage.setItem('access_token', access_token);
          createMainView();
          var userinfo = getUserInfo();
          if (userinfo.available_coupons > 0) {
            createFreeForBYOCView();
          }
          if (newAdv) {
            getImageDimensions(newAdv)
            .then(({ width, height }) => createAdsView(`${width}`, `${height}`))
            .catch((err) => console.error('Failed to load image', err));
          }
          off();
        }else if (data.error_code=='106') {
          alert('No access. 您需要存取權限。');
          logout();
        }else{
          alert('Timeout, please login again. 已逾時，請重新登入');
          logout();
        }
      }

  } catch (error) {
    console.error('Failed to read response:', error);
  }
}
