// This example is deliberately local to the tab. It has no publish or storage API.
(() => {
  const byId = id => document.getElementById(id);
  const samples = {
    cafe: {
      type: 'Neighborhood café', label: 'From the brunch menu', field: 'Featured dish',
      business: 'Honey & Oak', item: 'Brioche French Toast', value: '16',
      offer: 'Weekend brunch · Saturday & Sunday, 9–2',
      photos: [
        ['toast', 'French toast with bananas and blueberries'],
        ['waffle', 'Golden waffles and blueberries'],
        ['bowl', 'Avocado and greens with pomegranate']
      ]
    },
    florist: {
      type: 'Floral studio', label: 'In bloom this week', field: 'Arrangement',
      business: 'Willow & Stem', item: 'The Garden Bouquet', value: '65',
      offer: 'Complimentary local delivery this Friday',
      photos: [
        ['flower3', 'Garden bouquet of roses and greenery'],
        ['flower2', 'Pink and yellow flowers on a pink background'],
        ['flower1', 'Golden poppies against the sky']
      ]
    },
    contractor: {
      type: 'Custom builder', label: 'Recent project', field: 'Project name',
      business: 'Ridgeline Homes', item: 'Woodland Residence', value: 'Richmond, VA',
      offer: 'Now scheduling spring consultations',
      photos: [
        ['exterior', 'Modern home with an illuminated terrace at dusk'],
        ['patio', 'A bright open kitchen with a large island'],
        ['house', 'Contemporary home with a wood façade']
      ]
    }
  };
  const defaults = key => ({...samples[key], showOffer: true, photo: 0, upload: null});
  const drafts = Object.fromEntries(Object.keys(samples).map(key => [key, defaults(key)]));
  const fieldNames = ['business', 'item', 'value', 'offer'];
  const buttons = document.querySelectorAll('[data-sample]');
  const frame = byId('preview-frame');
  const shop = frame.querySelector('.shop');
  const dialog = byId('big-preview');
  let active = 'cafe';
  let pending = 0;

  function renderText() {
    const draft = drafts[active];
    const amount = draft.value.trim();
    const location = active === 'contractor';
    const invalid = !location && !!amount && !/^\d{1,6}(?:\.\d{0,2})?$/.test(amount);
    byId('amount-error').hidden = !invalid;
    byId('value').setAttribute('aria-invalid', String(invalid));
    byId('shop-name').textContent = draft.business.trim() || 'Your business';
    byId('shop-item').textContent = draft.item.trim() || draft.field;
    byId('shop-value').textContent = location || !amount || invalid ? (invalid ? '' : amount) : '$' + amount;
    byId('shop-banner').hidden = !draft.showOffer || !draft.offer.trim();
    byId('shop-offer').textContent = draft.offer;
    byId('offer').disabled = !draft.showOffer;
  }

  function showPhoto() {
    const {photo, photos, upload} = drafts[active];
    const local = photo === 'upload';
    const image = byId('shop-image');
    image.src = local ? upload : '/img/cm-' + photos[photo][0] + '.webp';
    image.alt = local ? 'Your selected photo' : photos[photo][1];
    byId('photos').querySelectorAll('button').forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === photo));
    });
    byId('choose-file').classList.toggle('cm-selected', local);
    byId('choose-file').querySelector('span').textContent = local ? 'Replace' : 'Upload';
    byId('choose-file').setAttribute('aria-label', local ? 'Replace your uploaded photo' : 'Upload your own photo');
  }

  function cancelUpload() {
    pending++;
    byId('image-error').hidden = true;
    byId('demo-status').textContent = '';
    byId('choose-file').removeAttribute('aria-busy');
  }

  function selectBusiness(key) {
    cancelUpload();
    active = key;
    const draft = drafts[active];
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.sample === active)));
    shop.dataset.kind = active;
    byId('shop-type').textContent = draft.type;
    byId('shop-label').textContent = draft.label;
    byId('feature-label').textContent = draft.field;
    const isProject = key === 'contractor';
    byId('value-label').textContent = isProject ? 'Location' : 'Price ($)';
    byId('value').inputMode = isProject ? 'text' : 'decimal';
    byId('value').maxLength = isProject ? 32 : 9;
    byId('value').closest('.cm-row').classList.toggle('cm-project', isProject);
    for (const name of fieldNames) byId(name).value = draft[name];
    byId('show-offer').checked = draft.showOffer;
    byId('photos').replaceChildren(...draft.photos.map(([path, alt], index) => {
      const button = document.createElement('button');
      const thumb = new Image();
      thumb.src = '/img/cm-' + path + '.webp';
      thumb.alt = alt;
      button.type = 'button';
      button.append(thumb);
      button.addEventListener('click', () => {
        cancelUpload();
        draft.photo = index;
        showPhoto();
        byId('demo-status').textContent = 'Preview photo: ' + alt;
      });
      return button;
    }));
    renderText();
    showPhoto();
    byId('demo-status').textContent = draft.type + ' example selected.';
  }

  for (const name of fieldNames) {
    byId(name).addEventListener('input', event => {
      drafts[active][name] = event.target.value;
      renderText();
    });
  }
  buttons.forEach(button => button.addEventListener('click', () => selectBusiness(button.dataset.sample)));
  byId('show-offer').addEventListener('change', event => {
    drafts[active].showOffer = event.target.checked;
    renderText();
  });
  byId('reset-demo').addEventListener('click', () => {
    if (drafts[active].upload) URL.revokeObjectURL(drafts[active].upload);
    drafts[active] = defaults(active);
    selectBusiness(active);
    byId('demo-status').textContent = 'This example has been reset.';
  });
  byId('choose-file').addEventListener('click', () => byId('file').click());
  byId('file').addEventListener('change', async event => {
    const file = event.target.files[0];
    if (!file) return;
    event.target.value = '';
    cancelUpload();
    const token = pending;
    const error = byId('image-error');
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 20 * 1024 * 1024) {
      error.textContent = 'Choose a JPG, PNG, or WebP photo up to 20 MB.';
      error.hidden = false;
      return;
    }
    byId('choose-file').setAttribute('aria-busy', 'true');
    const url = URL.createObjectURL(file);
    try {
      const test = new Image();
      test.src = url;
      await test.decode();
      if (token !== pending) return;
      const draft = drafts[active];
      if (draft.upload) URL.revokeObjectURL(draft.upload);
      draft.upload = url;
      draft.photo = 'upload';
      showPhoto();
      byId('demo-status').textContent = 'Your photo is in the preview.';
    } catch {
      if (token !== pending) return;
      error.textContent = 'This photo could not be opened. Try a different image.';
      error.hidden = false;
    } finally {
      if (drafts[active].upload !== url) URL.revokeObjectURL(url);
      if (token === pending) byId('choose-file').removeAttribute('aria-busy');
    }
  });

  byId('open-preview').addEventListener('click', () => {
    byId('big-frame').append(shop);
    dialog.showModal();
  });
  byId('close-preview').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => frame.append(shop));
  selectBusiness(active);
})();

/* Demo photo originals (Unsplash):
   img/cm-bowl.webp : https://images.unsplash.com/photo-1511690743698-d9d85f2fbf38
   img/cm-exterior.webp : https://images.unsplash.com/photo-1600585154340-be6161a56a0c
   img/cm-flower1.webp : https://images.unsplash.com/photo-1490750967868-88aa4486c946
   img/cm-flower2.webp : https://images.unsplash.com/photo-1526047932273-341f2a7631f9
   img/cm-flower3.webp : https://images.unsplash.com/photo-1487530811176-3780de880c2d
   img/cm-house.webp : https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde
   img/cm-patio.webp : https://images.unsplash.com/photo-1600607687920-4e2a09cf159d
   img/cm-toast.webp : https://images.unsplash.com/photo-1484723091739-30a097e8f929
   img/cm-waffle.webp : https://images.unsplash.com/photo-1562376552-0d160a2f238d
*/
