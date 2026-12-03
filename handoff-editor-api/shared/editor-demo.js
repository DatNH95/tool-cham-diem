function createEditorHandoffDemo() {
  const ballots = new Map();
  const categories = {};
  const profiles = AWARD_CATEGORIES.map((category, index) => {
    categories[category.group] ??= {};
    categories[category.group][category.id] = category.name;
    return {
      id: String(9001 + index),
      category_code: category.id,
      nomination_name: 'Hồ sơ mẫu · ' + category.name,
      form_data: {
        entity_name: 'Đơn vị minh họa Travel Awards',
        introduction: 'Hồ sơ mẫu dùng để xem luồng chấm điểm khi Editor chưa kết nối API.',
        achievements: 'Ví dụ: hoàn thiện quy trình phục vụ và thu thập phản hồi của khách.',
        differentiators: 'Ví dụ: phối hợp với đối tác địa phương để cải thiện trải nghiệm.',
        professional_0: 'Số liệu minh họa: thu thập phản hồi tại 3 điểm phục vụ.',
        narrative_0: 'Thông tin mẫu để BGK thử đọc hồ sơ và nhập nhận xét.'
      }
    };
  });

  return {
    session: { role: 'bgk', judgeId: '1', name: 'BGK minh họa' },
    request(module, params, form) {
      switch (module) {
        case 'getListHangMuc':
          return categories;
        case 'getListHoSo':
          return profiles.filter(profile => profile.category_code === params.hangmuc_id);
        case 'getDetailHoSo':
          return profiles.find(profile => profile.id === params.id);
        case 'getMark':
          return params.hoso_id ? ballots.get(params.hoso_id) ?? [] : [...ballots.values()].flat();
        case 'chamDiemHoSo': {
          const profileId = form.get('hoso_id');
          ballots.set(profileId, form.getAll('arrType[]').map(type => ({
            product_id: profileId,
            judge_account_id: '1',
            type,
            status: form.get('status'),
            score: form.get('arrMark[' + type + ']'),
            explanation: form.get('arrComment[' + type + ']')
          })));
          return null;
        }
        default:
          throw Error('Thao tác này chưa có trong dữ liệu mẫu.');
      }
    }
  };
}
