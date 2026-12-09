// ============================================================================
    // 1. DỮ LIỆU 15 HẠNG MỤC (6 TRỤ CỘT & 9 TIÊN PHONG) VÀ 59 TIÊU CHÍ
    // ============================================================================
    const AWARD_CATEGORIES = [
      // ------------------- TRỤ CỘT (6 HẠNG MỤC CON) -------------------
      {
        id: "tru-cot-1",
        code: "DD",
        group: "tru-cot",
        groupLabel: "Trụ cột",
        name: "Điểm đến du lịch của năm",
        councilWeight: 0.70,
        readerWeight: 0.30,
        criteriaCount: 5,
        criteria: [
          {
            code: "DD-1",
            name: "Trách nhiệm bền vững: bảo tồn di sản, môi trường & cộng đồng",
            isQuant: false,
            weight: 0.15,
            question: "Điểm đến có hành động bảo tồn/môi trường/cộng đồng cụ thể, có số liệu kết quả trong kỳ không?",
            levels: {
              1: "Có chủ trương bảo tồn, môi trường, cộng đồng; hoạt động còn đơn lẻ, ít số liệu",
              2: "Có 1–2 hoạt động cụ thể, kết quả mô tả định tính",
              3: "Có 3–5 hoạt động cụ thể, có số liệu kết quả trong kỳ",
              4: "Có chương trình bài bản, nhiều chỉ số đo được (rác thải, di tích tu bổ, hộ dân hưởng lợi…)",
              5: "Chương trình hệ thống, chỉ số đo được rõ, được bên thứ ba ghi nhận; là hình mẫu cho địa phương khác"
            }
          },
          {
            code: "DD-2",
            name: "Tăng trưởng lượt khách & doanh thu du lịch",
            isQuant: true,
            weight: 0.25,
            question: "Chỉ số tổng hợp = 50% tăng trưởng lượt khách + 50% tăng trưởng tổng thu (kỳ xét giải so cùng kỳ); xếp hạng trong shortlist",
            levels: {
              1: "Nhóm thấp nhất trong shortlist (điểm tính sẵn 1,0)",
              2: "Dưới mức giữa shortlist (≈ 2)",
              3: "Mức giữa shortlist (≈ 3)",
              4: "Trên mức giữa shortlist (≈ 4)",
              5: "Cao nhất trong shortlist (điểm tính sẵn 5,0)"
            }
          },
          {
            code: "DD-3",
            name: "Phát triển sản phẩm mới, hạ tầng & kết nối giao thông",
            isQuant: false,
            weight: 0.25,
            question: "Trong kỳ, điểm đến có sản phẩm/hạ tầng/kết nối mới tạo khác biệt rõ cho du khách không?",
            levels: {
              1: "Có sản phẩm/hạ tầng mới quy mô nhỏ hoặc đang hoàn thiện",
              2: "Có 1–2 sản phẩm/hạ tầng mới đã khai thác, tác động cục bộ",
              3: "Có nhiều sản phẩm/hạ tầng mới đã khai thác, tạo thêm lựa chọn rõ cho du khách",
              4: "Có sản phẩm/hạ tầng/kết nối mới quy mô lớn, đã khai thác và thu hút khách rõ",
              5: "Sản phẩm/hạ tầng/đường bay mới quy mô lớn, tạo động lực tăng trưởng nổi bật nhất trong shortlist"
            }
          },
          {
            code: "DD-4",
            name: "Chính sách, môi trường đầu tư & xúc tiến du lịch",
            isQuant: false,
            weight: 0.15,
            question: "Chính sách/xúc tiến của tỉnh có mới, cụ thể và đã triển khai thực tế không?",
            levels: {
              1: "Có kế hoạch, chính sách xúc tiến đã ban hành, triển khai bước đầu",
              2: "Có chính sách/chương trình xúc tiến đã triển khai, quy mô nhỏ",
              3: "Có chính sách/chương trình xúc tiến đã triển khai, quy mô trung bình, có kết quả ban đầu",
              4: "Chính sách ưu đãi đầu tư, kích cầu, xúc tiến quốc tế đã triển khai, có kết quả đo được",
              5: "Chính sách đột phá, triển khai đồng bộ, kết quả đo được vượt trội; được ghi nhận rộng rãi"
            }
          },
          {
            code: "DD-5",
            name: "Độ phủ truyền thông & nhận diện thương hiệu điểm đến",
            isQuant: false,
            weight: 0.20,
            question: "Điểm đến có độ phủ truyền thông và mức nhận diện thương hiệu nổi bật trong kỳ không?",
            levels: {
              1: "Được nhắc đến trên truyền thông ở mức cơ bản; nhận diện thương hiệu đang hình thành",
              2: "Được nhắc đến định kỳ trên truyền thông trong nước; có thông điệp thương hiệu",
              3: "Được nhắc đến thường xuyên trong nước; nhận diện thương hiệu rõ, cảm nhận chủ yếu tích cực",
              4: "Độ phủ cao trong nước, bắt đầu có độ phủ quốc tế; cảm nhận tích cực cao",
              5: "Độ phủ cao cả trong nước và quốc tế, thương hiệu rõ nét, cảm nhận tích cực vượt trội trong shortlist"
            }
          }
        ]
      },
      {
        id: "tru-cot-2",
        code: "LH",
        group: "tru-cot",
        groupLabel: "Trụ cột",
        name: "Doanh nghiệp lữ hành của năm",
        councilWeight: 0.60,
        readerWeight: 0.40,
        criteriaCount: 5,
        criteria: [
          {
            code: "LH-1",
            name: "Trách nhiệm bền vững: thực hành du lịch có trách nhiệm với điểm đến & đối tác địa phương",
            isQuant: false,
            weight: 0.15,
            question: "Doanh nghiệp có chính sách và hoạt động du lịch có trách nhiệm được áp dụng vào sản phẩm thực tế không?",
            levels: {
              1: "Có chính sách du lịch có trách nhiệm ở mức cam kết",
              2: "Có chính sách và một số hoạt động đơn lẻ",
              3: "Có chính sách và hoạt động đều đặn, áp dụng vào một phần sản phẩm",
              4: "Tích hợp vào phần lớn sản phẩm (nhà cung cấp địa phương, giảm rác, bảo vệ di sản), có số liệu",
              5: "Tích hợp toàn diện, có số liệu và chứng nhận (Travelife…); dẫn dắt thực hành của ngành"
            }
          },
          {
            code: "LH-2",
            name: "Quy mô, doanh thu & tốc độ tăng trưởng kinh doanh",
            isQuant: true,
            weight: 0.20,
            question: "Chỉ số tổng hợp = 40% doanh thu + 30% tăng trưởng doanh thu + 30% lượt khách; xếp hạng trong cùng phân khúc",
            levels: {
              1: "Nhóm thấp nhất trong shortlist (điểm tính sẵn 1,0)",
              2: "Dưới mức giữa shortlist (≈ 2)",
              3: "Mức giữa shortlist (≈ 3)",
              4: "Trên mức giữa shortlist (≈ 4)",
              5: "Cao nhất trong shortlist (điểm tính sẵn 5,0)"
            }
          },
          {
            code: "LH-3",
            name: "Đa dạng & chất lượng sản phẩm tour",
            isQuant: false,
            weight: 0.25,
            question: "Danh mục tour có đa dạng, khác biệt và được thiết kế tốt không?",
            levels: {
              1: "Danh mục tour phổ thông, chất lượng ổn định",
              2: "Có 1–2 sản phẩm khác biệt",
              3: "Có nhiều sản phẩm khác biệt, thiết kế tốt",
              4: "Danh mục đa dạng, nhiều sản phẩm chuyên đề/độc quyền, thiết kế chuyên nghiệp",
              5: "Danh mục đa dạng, nhiều sản phẩm độc quyền, tạo xu hướng thị trường"
            }
          },
          {
            code: "LH-4",
            name: "Năng lực vận hành, đội ngũ hướng dẫn viên & CSKH",
            isQuant: false,
            weight: 0.25,
            question: "Doanh nghiệp có đủ năng lực vận hành an toàn, chuyên nghiệp và chăm sóc khách tốt không?",
            levels: {
              1: "Đội ngũ và quy trình vận hành đáp ứng yêu cầu cơ bản",
              2: "Có HDV cơ hữu, quy trình CSKH cơ bản",
              3: "Đội ngũ HDV cơ hữu vừa đủ, quy trình CSKH và xử lý sự cố rõ ràng",
              4: "Đội ngũ HDV cơ hữu lớn, được đào tạo định kỳ, quy trình CSKH chuẩn hóa",
              5: "Đội ngũ lớn, đào tạo bài bản, quy trình xử lý sự cố & CSKH chuẩn hóa ở mức quốc tế"
            }
          },
          {
            code: "LH-5",
            name: "Ứng dụng công nghệ, đổi mới sản phẩm",
            isQuant: false,
            weight: 0.15,
            question: "Công nghệ/đổi mới có được áp dụng thực tế và tạo giá trị cho khách không?",
            levels: {
              1: "Có website giới thiệu và kênh liên hệ trực tuyến",
              2: "Có đặt tour trực tuyến hoặc CRM",
              3: "Có đặt tour, thanh toán trực tuyến và CRM; có cải tiến sản phẩm",
              4: "Nền tảng số tích hợp nhiều khâu (đặt, thanh toán, CSKH), có sản phẩm đổi mới",
              5: "Nền tảng số đồng bộ, khai thác dữ liệu khách; có sản phẩm đổi mới dẫn dắt thị trường"
            }
          }
        ]
      },
      {
        id: "tru-cot-3",
        code: "KS",
        group: "tru-cot",
        groupLabel: "Trụ cột",
        name: "Khách sạn của năm",
        councilWeight: 0.50,
        readerWeight: 0.50,
        criteriaCount: 5,
        criteria: [
          {
            code: "KS-1",
            name: "Thực hành bền vững, bảo vệ môi trường",
            isQuant: false,
            weight: 0.10,
            question: "Khách sạn có thực hành bền vững hệ thống, có chứng nhận hoặc số liệu không?",
            levels: {
              1: "Có các biện pháp tiết kiệm năng lượng, giảm nhựa cơ bản",
              2: "Có chương trình nội bộ về môi trường",
              3: "Có chương trình nội bộ và theo dõi chỉ số năng lượng/nước/rác",
              4: "Có Nhãn Bông sen xanh hoặc chứng nhận tương đương, chỉ số cải thiện qua các năm",
              5: "Có chứng nhận quốc tế (Green Key, EarthCheck, LEED/EDGE…), chỉ số cải thiện rõ, công bố minh bạch"
            }
          },
          {
            code: "KS-2",
            name: "Chất lượng cơ sở vật chất & tiện nghi",
            isQuant: false,
            weight: 0.25,
            question: "Cơ sở vật chất có đạt và vượt chuẩn hạng sao, được duy tu/nâng cấp không?",
            levels: {
              1: "Đạt chuẩn hạng sao, duy trì tốt",
              2: "Tốt so với hạng sao; có duy tu định kỳ",
              3: "Tốt so với hạng sao; có nâng cấp một phần trong kỳ",
              4: "Vượt chuẩn hạng sao, có đầu tư/nâng cấp đáng kể trong kỳ",
              5: "Vượt chuẩn rõ rệt, đầu tư lớn trong kỳ, tiện nghi nổi bật nhất phân khúc"
            }
          },
          {
            code: "KS-3",
            name: "Chất lượng dịch vụ & đội ngũ nhân sự",
            isQuant: false,
            weight: 0.30,
            question: "Đội ngũ có được đào tạo bài bản và quy trình dịch vụ chuẩn hóa không?",
            levels: {
              1: "Có quy trình dịch vụ và đào tạo nhân sự cơ bản",
              2: "Có chương trình đào tạo định kỳ",
              3: "Đào tạo định kỳ, tỷ lệ nhân sự có chứng chỉ nghiệp vụ ở mức khá",
              4: "Tỷ lệ chứng chỉ cao, quy trình dịch vụ chuẩn hóa",
              5: "Tỷ lệ chứng chỉ cao, giờ đào tạo/người cao, quy trình chuẩn quốc tế, có giải thưởng dịch vụ"
            }
          },
          {
            code: "KS-4",
            name: "Đổi mới trải nghiệm khách hàng",
            isQuant: false,
            weight: 0.15,
            question: "Khách sạn có sáng kiến mới trong kỳ làm khác biệt trải nghiệm không?",
            levels: {
              1: "Duy trì chất lượng trải nghiệm hiện có, có cải tiến nhỏ",
              2: "Có 1–2 cải tiến dịch vụ/tiện ích trong kỳ",
              3: "Có cải tiến tạo khác biệt vừa phải cho khách",
              4: "Có sáng kiến trải nghiệm mới, khác biệt rõ",
              5: "Sáng kiến trải nghiệm mới, độc đáo, được thị trường/báo chí ghi nhận"
            }
          },
          {
            code: "KS-5",
            name: "Điểm đánh giá trên các nền tảng đặt phòng (OTA) và review trong năm",
            isQuant: true,
            weight: 0.20,
            question: "Điểm đánh giá OTA bình quân có trọng số theo số lượt đánh giá; xếp hạng trong shortlist",
            levels: {
              1: "Nhóm thấp nhất trong shortlist (điểm tính sẵn 1,0)",
              2: "Dưới mức giữa shortlist (≈ 2)",
              3: "Mức giữa shortlist (≈ 3)",
              4: "Trên mức giữa shortlist (≈ 4)",
              5: "Cao nhất trong shortlist (điểm tính sẵn 5,0)"
            }
          }
        ]
      },
      {
        id: "tru-cot-4",
        code: "RS",
        group: "tru-cot",
        groupLabel: "Trụ cột",
        name: "Khu nghỉ dưỡng của năm (Resort)",
        councilWeight: 0.50,
        readerWeight: 0.50,
        criteriaCount: 5,
        criteria: [
          {
            code: "RS-1",
            name: "Thực hành bền vững, bảo vệ môi trường",
            isQuant: false,
            weight: 0.10,
            question: "Resort có thực hành bền vững hệ thống, có chứng nhận hoặc số liệu không?",
            levels: {
              1: "Có các biện pháp tiết kiệm năng lượng, giảm nhựa cơ bản",
              2: "Có chương trình nội bộ về môi trường",
              3: "Có chương trình nội bộ và theo dõi chỉ số năng lượng/nước/rác",
              4: "Có chứng nhận bền vững, chỉ số cải thiện, có hoạt động bảo tồn hệ sinh thái",
              5: "Có chứng nhận quốc tế, chỉ số cải thiện rõ, bảo tồn hệ sinh thái tại chỗ bài bản"
            }
          },
          {
            code: "RS-2",
            name: "Không gian, kiến trúc & cảnh quan",
            isQuant: false,
            weight: 0.25,
            question: "Kiến trúc, cảnh quan có chất lượng thiết kế cao và hài hòa với tự nhiên không?",
            levels: {
              1: "Thiết kế đạt chuẩn, cảnh quan được chăm sóc",
              2: "Thiết kế đẹp, có điểm nhấn cảnh quan",
              3: "Thiết kế đẹp, cảnh quan chăm chút, hài hòa với tự nhiên",
              4: "Kiến trúc có dấu ấn riêng, trải nghiệm không gian đặc sắc",
              5: "Kiến trúc có giải thưởng thiết kế, cảnh quan hài hòa tự nhiên, không gian là điểm đến tự thân"
            }
          },
          {
            code: "RS-3",
            name: "Dịch vụ nghỉ dưỡng cao cấp (spa, ẩm thực, giải trí)",
            isQuant: false,
            weight: 0.25,
            question: "Hệ thống dịch vụ có đầy đủ, chất lượng cao và đồng bộ không?",
            levels: {
              1: "Có đủ dịch vụ nghỉ dưỡng cơ bản",
              2: "Có spa, ẩm thực, giải trí ở mức tốt",
              3: "Đủ hạng mục spa/ẩm thực/giải trí, chất lượng tốt, đồng bộ",
              4: "Dịch vụ cao cấp, có cá nhân hóa trải nghiệm",
              5: "Dịch vụ cao cấp có thương hiệu riêng/giải thưởng (spa, nhà hàng), cá nhân hóa trọn vẹn"
            }
          },
          {
            code: "RS-4",
            name: "Bản sắc địa phương & tính độc đáo",
            isQuant: false,
            weight: 0.20,
            question: "Resort có đưa văn hóa, nhân lực, nguyên liệu địa phương vào trải nghiệm không?",
            levels: {
              1: "Có yếu tố địa phương trong trang trí hoặc ẩm thực",
              2: "Có yếu tố địa phương ở 2 khía cạnh (trang trí, ẩm thực, hoạt động)",
              3: "Yếu tố địa phương rõ ở kiến trúc, ẩm thực và hoạt động",
              4: "Bản sắc địa phương xuyên suốt; sử dụng nhiều nhân sự, nguyên liệu địa phương",
              5: "Bản sắc địa phương xuyên suốt, độc đáo; tỷ lệ nhân sự/nguyên liệu địa phương cao, góp phần bảo tồn văn hóa"
            }
          },
          {
            code: "RS-5",
            name: "Điểm đánh giá trên các nền tảng đặt phòng (OTA) và review trong năm",
            isQuant: true,
            weight: 0.20,
            question: "Điểm đánh giá OTA bình quân có trọng số theo số lượt đánh giá; xếp hạng trong shortlist",
            levels: {
              1: "Nhóm thấp nhất trong shortlist (điểm tính sẵn 1,0)",
              2: "Dưới mức giữa shortlist (≈ 2)",
              3: "Mức giữa shortlist (≈ 3)",
              4: "Trên mức giữa shortlist (≈ 4)",
              5: "Cao nhất trong shortlist (điểm tính sẵn 5,0)"
            }
          }
        ]
      },
      {
        id: "tru-cot-5",
        code: "HK",
        group: "tru-cot",
        groupLabel: "Trụ cột",
        name: "Hãng hàng không du lịch của năm",
        councilWeight: 0.60,
        readerWeight: 0.40,
        criteriaCount: 6,
        criteria: [
          {
            code: "HK-1",
            name: "Trách nhiệm bền vững: giảm phát thải, nhiên liệu bền vững",
            isQuant: false,
            weight: 0.15,
            question: "Hãng có lộ trình và hành động giảm phát thải cụ thể không?",
            levels: {
              1: "Có cam kết giảm phát thải",
              2: "Có chương trình tiết kiệm nhiên liệu",
              3: "Có đội tàu thế hệ mới và chương trình tiết kiệm nhiên liệu đo được",
              4: "Có lộ trình net-zero, bắt đầu sử dụng SAF",
              5: "Lộ trình net-zero rõ, đã sử dụng SAF, chương trình bù đắp carbon minh bạch"
            }
          },
          {
            code: "HK-2",
            name: "Mạng đường bay, tần suất & đường bay du lịch mới",
            isQuant: false,
            weight: 0.25,
            question: "Mạng bay và đường bay mới có đóng góp rõ cho kết nối du lịch Việt Nam không?",
            levels: {
              1: "Duy trì mạng bay đến các điểm du lịch chính",
              2: "Tăng tần suất trên một số đường bay du lịch",
              3: "Có 1–2 đường bay mới hoặc tăng tần suất đáng kể",
              4: "Mở nhiều đường bay mới đến/đi điểm du lịch",
              5: "Mở nhiều đường bay mới, mở thị trường khách mới cho Việt Nam"
            }
          },
          {
            code: "HK-3",
            name: "Chất lượng dịch vụ, tỷ lệ đúng giờ",
            isQuant: true,
            weight: 0.25,
            question: "Chỉ số = tỷ lệ đúng giờ (OTP) trong kỳ theo nguồn độc lập; xếp hạng trong shortlist",
            levels: {
              1: "Nhóm thấp nhất trong shortlist (điểm tính sẵn 1,0)",
              2: "Dưới mức giữa shortlist (≈ 2)",
              3: "Mức giữa shortlist (≈ 3)",
              4: "Trên mức giữa shortlist (≈ 4)",
              5: "Cao nhất trong shortlist (điểm tính sẵn 5,0)"
            }
          },
          {
            code: "HK-4",
            name: "Chính sách giá & chương trình kích cầu du lịch",
            isQuant: false,
            weight: 0.10,
            question: "Hãng có chương trình giá/kích cầu gắn với điểm đến du lịch, có kết quả không?",
            levels: {
              1: "Có chương trình giá khuyến mại chung",
              2: "Có chương trình khuyến mại theo mùa du lịch",
              3: "Có chương trình kích cầu gắn với điểm đến",
              4: "Chương trình kích cầu gắn điểm đến, quy mô lớn",
              5: "Chương trình kích cầu gắn điểm đến, quy mô lớn, có số liệu hành khách tăng rõ"
            }
          },
          {
            code: "HK-5",
            name: "Hợp tác quảng bá điểm đến với địa phương/doanh nghiệp",
            isQuant: false,
            weight: 0.15,
            question: "Hãng có hợp tác quảng bá điểm đến cụ thể với địa phương/doanh nghiệp không?",
            levels: {
              1: "Có hoạt động quảng bá điểm đến trên kênh của hãng",
              2: "Có 1–2 thỏa thuận hợp tác, hoạt động ở mức truyền thông",
              3: "Có nhiều thỏa thuận hợp tác, có hoạt động chung",
              4: "Nhiều chương trình hợp tác có ngân sách, sự kiện",
              5: "Nhiều chương trình hợp tác có ngân sách, sự kiện, kết quả đo được (khách đến điểm đến tăng)"
            }
          },
          {
            code: "HK-6",
            name: "Đổi mới trải nghiệm khách hàng",
            isQuant: false,
            weight: 0.10,
            question: "Hãng có sản phẩm/dịch vụ mới cải thiện trải nghiệm hành khách trong kỳ không?",
            levels: {
              1: "Duy trì chất lượng trải nghiệm hiện có, có cải tiến nhỏ",
              2: "Có 1–2 cải tiến (check-in số, suất ăn, giải trí)",
              3: "Có nhiều cải tiến trải nghiệm hành khách trong kỳ",
              4: "Có đổi mới nổi bật, khác biệt rõ với hãng khác",
              5: "Đổi mới nổi bật, tiên phong trong khu vực"
            }
          }
        ]
      },
      {
        id: "tru-cot-6",
        code: "TN",
        group: "tru-cot",
        groupLabel: "Trụ cột",
        name: "Trải nghiệm du lịch của năm",
        councilWeight: 0.40,
        readerWeight: 0.60,
        criteriaCount: 5,
        criteria: [
          {
            code: "TN-1",
            name: "Trách nhiệm với cộng đồng/di sản tại nơi diễn ra",
            isQuant: false,
            weight: 0.10,
            question: "Trải nghiệm có tạo lợi ích cho cộng đồng và tôn trọng di sản/không gian nơi diễn ra không?",
            levels: {
              1: "Tôn trọng không gian, di sản nơi diễn ra",
              2: "Có sử dụng lao động/nhà cung cấp địa phương",
              3: "Cộng đồng tham gia và có hưởng lợi",
              4: "Cộng đồng tham gia và hưởng lợi rõ, có biện pháp bảo vệ di sản",
              5: "Cộng đồng đồng hành và hưởng lợi rõ, bảo vệ di sản bài bản, là hình mẫu"
            }
          },
          {
            code: "TN-2",
            name: "Tính sáng tạo, độc đáo của trải nghiệm",
            isQuant: false,
            weight: 0.30,
            question: "Trải nghiệm có ý tưởng mới, khác biệt so với sản phẩm cùng loại không?",
            levels: {
              1: "Trải nghiệm được thiết kế tốt trên mô hình đã có",
              2: "Có điểm mới nhỏ trong cách kể chuyện/hình thức",
              3: "Có điểm mới rõ trong cách kể chuyện/hình thức",
              4: "Ý tưởng độc đáo, khác biệt rõ với sản phẩm cùng loại",
              5: "Ý tưởng độc đáo, lần đầu có tại Việt Nam hoặc tạo xu hướng"
            }
          },
          {
            code: "TN-3",
            name: "Chất lượng tổ chức, chuyên nghiệp trong vận hành",
            isQuant: false,
            weight: 0.25,
            question: "Khâu tổ chức có chuyên nghiệp, an toàn, ổn định không?",
            levels: {
              1: "Vận hành đáp ứng yêu cầu, có phương án an toàn",
              2: "Vận hành ổn định, khiếu nại được xử lý",
              3: "Vận hành ổn định, ít khiếu nại",
              4: "Vận hành chuyên nghiệp, phương án an toàn đầy đủ, rất ít khiếu nại",
              5: "Vận hành chuyên nghiệp quy mô lớn, phương án an toàn đầy đủ, gần như không khiếu nại"
            }
          },
          {
            code: "TN-4",
            name: "Số lượng & tăng trưởng khách tham gia",
            isQuant: true,
            weight: 0.15,
            question: "Chỉ số = lượt khách (60%) + tăng trưởng so mùa trước (40%); xếp hạng trong shortlist",
            levels: {
              1: "Nhóm thấp nhất trong shortlist (điểm tính sẵn 1,0)",
              2: "Dưới mức giữa shortlist (≈ 2)",
              3: "Mức giữa shortlist (≈ 3)",
              4: "Trên mức giữa shortlist (≈ 4)",
              5: "Cao nhất trong shortlist (điểm tính sẵn 5,0)"
            }
          },
          {
            code: "TN-5",
            name: "Mức độ lan tỏa truyền thông & mạng xã hội",
            isQuant: false,
            weight: 0.20,
            question: "Trải nghiệm có được báo chí và mạng xã hội nhắc đến rộng rãi, tích cực trong kỳ không?",
            levels: {
              1: "Được nhắc đến chủ yếu qua kênh của đơn vị",
              2: "Có bài báo/nội dung mạng xã hội ở phạm vi địa phương",
              3: "Lan tỏa ở phạm vi khu vực, có số liệu reach/tương tác",
              4: "Lan tỏa toàn quốc, nhiều nội dung tự nhiên từ du khách",
              5: "Lan tỏa toàn quốc hoặc quốc tế, báo chí lớn đưa tin, số liệu reach/tương tác cao"
            }
          }
        ]
      },

      // ------------------- TIÊN PHONG (9 HẠNG MỤC CON) -------------------
      {
        id: "tien-phong-1",
        code: "NV",
        group: "tien-phong",
        groupLabel: "Tiên phong",
        name: "Nhân vật du lịch của năm",
        councilWeight: 0.90,
        readerWeight: 0.10,
        criteriaCount: 3,
        criteria: [
          {
            code: "NV-1",
            name: "Tính tiên phong, sáng tạo trong đóng góp cho ngành",
            isQuant: false,
            weight: 0.35,
            question: "Đóng góp của cá nhân có mở hướng mới cho ngành không?",
            levels: {
              1: "Hoàn thành tốt vai trò, có đóng góp ổn định cho ngành",
              2: "Có sáng kiến trong phạm vi công việc",
              3: "Có sáng kiến mới trong phạm vi đơn vị",
              4: "Có sáng kiến ở tầm địa phương/lĩnh vực, được nơi khác học theo",
              5: "Tiên phong ở tầm ngành/quốc gia, được nhiều đơn vị học theo"
            }
          },
          {
            code: "NV-2",
            name: "Hiệu quả/tác động thực tế đo lường được",
            isQuant: false,
            weight: 0.45,
            question: "Đóng góp đã tạo kết quả đo được (khách, doanh thu, việc làm, chính sách) chưa?",
            levels: {
              1: "Có kết quả mô tả rõ ràng",
              2: "Có số liệu kết quả ban đầu",
              3: "Có số liệu kết quả ở phạm vi đơn vị/địa phương",
              4: "Tác động đo được, phạm vi rộng",
              5: "Tác động lớn, đo được, được bên thứ ba xác nhận"
            }
          },
          {
            code: "NV-3",
            name: "Ghi nhận từ cộng đồng chuyên môn, đồng nghiệp trong ngành",
            isQuant: false,
            weight: 0.20,
            question: "Đồng nghiệp/chuyên gia đánh giá thế nào về cá nhân?",
            levels: {
              1: "Người tham chiếu xác nhận đóng góp",
              2: "Người tham chiếu xác nhận tích cực",
              3: "Được đồng nghiệp, đơn vị trong ngành ghi nhận",
              4: "Được ghi nhận rộng (giải thưởng, vai trò hiệp hội)",
              5: "Được ghi nhận rộng rãi và người tham chiếu đánh giá rất cao"
            }
          }
        ]
      },
      {
        id: "tien-phong-2",
        code: "BV",
        group: "tien-phong",
        groupLabel: "Tiên phong",
        name: "Sáng kiến du lịch bền vững của năm",
        councilWeight: 0.80,
        readerWeight: 0.20,
        criteriaCount: 4,
        criteria: [
          {
            code: "BV-1",
            name: "Mức độ đổi mới so với thực hành hiện tại",
            isQuant: false,
            weight: 0.20,
            question: "Sáng kiến có cách làm mới so với thực hành phổ biến không?",
            levels: {
              1: "Áp dụng tốt cách làm đã có",
              2: "Có điều chỉnh, cải tiến nhỏ so với cách làm hiện có",
              3: "Cải tiến đáng kể cách làm hiện có",
              4: "Cách tiếp cận mới so với thực hành phổ biến",
              5: "Cách tiếp cận mới, lần đầu áp dụng trong ngành du lịch Việt Nam"
            }
          },
          {
            code: "BV-2",
            name: "Tính khả thi & hiệu quả đo lường được",
            isQuant: false,
            weight: 0.30,
            question: "Sáng kiến có vận hành ổn định và có chỉ số trước/sau rõ ràng không?",
            levels: {
              1: "Đang vận hành, có mô tả kết quả",
              2: "Có số liệu kết quả ban đầu",
              3: "Có số liệu kết quả, chưa có baseline hoặc chưa xác minh",
              4: "Có baseline và kết quả rõ ràng, cải thiện đáng kể",
              5: "Baseline và kết quả rõ ràng, cải thiện lớn, có đánh giá bên thứ ba"
            }
          },
          {
            code: "BV-3",
            name: "Tác động môi trường & xã hội cụ thể",
            isQuant: false,
            weight: 0.30,
            question: "Quy mô tác động môi trường/xã hội đến đâu?",
            levels: {
              1: "Có tác động tích cực trong phạm vi nhỏ",
              2: "Tác động rõ ở một khía cạnh",
              3: "Tác động rõ trong phạm vi một điểm đến/cộng đồng",
              4: "Tác động rộng, ở hai khía cạnh (môi trường, xã hội)",
              5: "Tác động lớn, nhiều chiều (môi trường + sinh kế + văn hóa)"
            }
          },
          {
            code: "BV-4",
            name: "Khả năng nhân rộng",
            isQuant: false,
            weight: 0.20,
            question: "Mô hình có thể áp dụng ở nơi khác với chi phí hợp lý không?",
            levels: {
              1: "Phù hợp với điều kiện riêng của nơi triển khai",
              2: "Có thể nhân rộng ở nơi có điều kiện tương tự",
              3: "Có thể nhân rộng với điều chỉnh",
              4: "Đã có kế hoạch hoặc thử nghiệm nhân rộng ở nơi khác",
              5: "Đã được nhân rộng ở nơi khác hoặc có bộ công cụ chuyển giao"
            }
          }
        ]
      },
      {
        id: "tien-phong-3",
        code: "DX",
        group: "tien-phong",
        groupLabel: "Tiên phong",
        name: "Điểm đến du lịch xanh của năm",
        councilWeight: 0.70,
        readerWeight: 0.30,
        criteriaCount: 3,
        criteria: [
          {
            code: "DX-1",
            name: "Mức độ đổi mới trong chính sách & hành động môi trường",
            isQuant: false,
            weight: 0.30,
            question: "Chính sách/hành động môi trường có mới, quyết liệt và đi vào thực tế không?",
            levels: {
              1: "Có văn bản chính sách môi trường đã ban hành",
              2: "Có hành động cụ thể ở 1 lĩnh vực",
              3: "Có hành động cụ thể ở một số lĩnh vực",
              4: "Chính sách mạnh (giảm nhựa, năng lượng sạch…) thực thi ở nhiều lĩnh vực",
              5: "Chính sách đột phá được thực thi đồng bộ"
            }
          },
          {
            code: "DX-2",
            name: "Hiệu quả đo lường được (chứng nhận xanh: Green Key, ESG…)",
            isQuant: false,
            weight: 0.40,
            question: "Có chỉ số môi trường trước/sau hoặc chứng nhận xanh độc lập không?",
            levels: {
              1: "Có mô tả kết quả môi trường",
              2: "Có số liệu cải thiện ở 1 chỉ số",
              3: "Có số liệu cải thiện hoặc 1 chứng nhận",
              4: "Số liệu cải thiện ở nhiều chỉ số và có chứng nhận",
              5: "Số liệu cải thiện rõ trên nhiều chỉ số và có chứng nhận quốc tế"
            }
          },
          {
            code: "DX-3",
            name: "Sự tham gia & hưởng lợi của cộng đồng địa phương",
            isQuant: false,
            weight: 0.30,
            question: "Cộng đồng có tham gia và hưởng lợi từ chương trình xanh không?",
            levels: {
              1: "Cộng đồng được thông tin, vận động",
              2: "Cộng đồng tham gia một số hoạt động",
              3: "Cộng đồng tham gia thường xuyên",
              4: "Cộng đồng tham gia và có nguồn thu từ du lịch xanh",
              5: "Cộng đồng đồng quản lý, có sinh kế xanh tạo thu nhập"
            }
          }
        ]
      },
      {
        id: "tien-phong-4",
        code: "SP",
        group: "tien-phong",
        groupLabel: "Tiên phong",
        name: "Sản phẩm du lịch sáng tạo của năm",
        councilWeight: 0.50,
        readerWeight: 0.50,
        criteriaCount: 3,
        criteria: [
          {
            code: "SP-1",
            name: "Tính mới & độc đáo",
            isQuant: false,
            weight: 0.45,
            question: "Sản phẩm có mới thực sự so với thị trường không?",
            levels: {
              1: "Sản phẩm mới trên nền mô hình đã có",
              2: "Có điểm mới nhỏ",
              3: "Có điểm mới rõ ở một khía cạnh (nội dung, hình thức, công nghệ)",
              4: "Có điểm mới rõ ở nhiều khía cạnh",
              5: "Mô hình hoàn toàn mới tại Việt Nam, tạo phân khúc mới"
            }
          },
          {
            code: "SP-2",
            name: "Tiềm năng phát triển & khả năng nhân rộng dài hạn",
            isQuant: false,
            weight: 0.25,
            question: "Sản phẩm có mô hình kinh doanh bền vững và khả năng mở rộng không?",
            levels: {
              1: "Đang vận hành, có kế hoạch phát triển",
              2: "Có doanh thu ban đầu",
              3: "Có doanh thu ổn định, có kế hoạch mở rộng",
              4: "Tăng trưởng tốt, có kế hoạch mở rộng cụ thể",
              5: "Tăng trưởng nhanh, đã/đang mở rộng ra thị trường khác"
            }
          },
          {
            code: "SP-3",
            name: "Mức độ đón nhận của thị trường",
            isQuant: false,
            weight: 0.30,
            question: "Sản phẩm đã được thị trường đón nhận đến mức nào trong kỳ?",
            levels: {
              1: "Đã có khách sử dụng thực tế",
              2: "Có lượng khách ban đầu, có đánh giá trực tuyến",
              3: "Có lượng khách ổn định, đánh giá trực tuyến tích cực",
              4: "Lượt đặt/doanh thu tăng tốt, đánh giá trực tuyến cao",
              5: "Lượt đặt/doanh thu tăng nhanh, vượt kỳ vọng; đánh giá trực tuyến cao với số lượng lớn"
            }
          }
        ]
      },
      {
        id: "tien-phong-5",
        code: "CDS",
        group: "tien-phong",
        groupLabel: "Tiên phong",
        name: "Chuyển đổi số xuất sắc trong du lịch",
        councilWeight: 0.60,
        readerWeight: 0.40,
        criteriaCount: 3,
        criteria: [
          {
            code: "CDS-1",
            name: "Mức độ ứng dụng công nghệ (AI, dữ liệu, ứng dụng…)",
            isQuant: false,
            weight: 0.30,
            question: "Mức độ công nghệ và độ sâu tích hợp vào vận hành?",
            levels: {
              1: "Đã số hóa một số khâu (website, biểu mẫu trực tuyến)",
              2: "Có ứng dụng/nền tảng cho 1 quy trình",
              3: "Có ứng dụng/nền tảng riêng tích hợp một số quy trình",
              4: "Nền tảng tích hợp nhiều quy trình, có dùng dữ liệu",
              5: "Hệ sinh thái số dùng dữ liệu/AI, tích hợp đầu-cuối"
            }
          },
          {
            code: "CDS-2",
            name: "Hiệu quả cải thiện trải nghiệm khách hàng",
            isQuant: false,
            weight: 0.40,
            question: "Giải pháp giúp khách thuận tiện hơn đến mức nào, có số liệu không?",
            levels: {
              1: "Có mô tả lợi ích cho khách hàng",
              2: "Có số liệu sử dụng",
              3: "Có số liệu sử dụng/hài lòng",
              4: "Cải thiện rõ có số liệu ở 1–2 chỉ số",
              5: "Cải thiện rõ rệt có số liệu (thời gian chờ, tỷ lệ chuyển đổi, người dùng tích cực)"
            }
          },
          {
            code: "CDS-3",
            name: "Hiệu quả vận hành nội bộ",
            isQuant: false,
            weight: 0.30,
            question: "Giải pháp giảm chi phí/thời gian vận hành đến mức nào?",
            levels: {
              1: "Có mô tả lợi ích vận hành",
              2: "Có cải thiện ở một quy trình",
              3: "Có cải thiện đo được ở một quy trình",
              4: "Tiết kiệm đo được ở một số quy trình",
              5: "Tiết kiệm lớn, đo được trên nhiều quy trình"
            }
          }
        ]
      },
      {
        id: "tien-phong-6",
        code: "LC",
        group: "tien-phong",
        groupLabel: "Tiên phong",
        name: "Làng du lịch cộng đồng tiêu biểu của năm",
        councilWeight: 0.60,
        readerWeight: 0.40,
        criteriaCount: 3,
        criteria: [
          {
            code: "LC-1",
            name: "Tính đặc sắc, khác biệt của mô hình cộng đồng",
            isQuant: false,
            weight: 0.35,
            question: "Mô hình có giữ và phát huy bản sắc riêng không?",
            levels: {
              1: "Mô hình có yếu tố văn hóa địa phương",
              2: "Có hoạt động văn hóa đặc trưng",
              3: "Có nhiều hoạt động văn hóa đặc trưng, bản sắc rõ",
              4: "Bản sắc nổi bật, bảo tồn nghề/lễ hội/kiến trúc truyền thống",
              5: "Bản sắc nổi bật, bảo tồn nghề/lễ hội/kiến trúc truyền thống một cách sống động"
            }
          },
          {
            code: "LC-2",
            name: "Tính bền vững trong vận hành",
            isQuant: false,
            weight: 0.30,
            question: "Mô hình có quy chế quản lý, chia sẻ lợi ích và môi trường rõ ràng không?",
            levels: {
              1: "Đang vận hành, có sự hỗ trợ từ bên ngoài",
              2: "Có quy chế cơ bản",
              3: "Có quy chế cơ bản, tự vận hành",
              4: "Quy chế rõ, tự chủ tài chính phần lớn",
              5: "Quy chế minh bạch, tài chính tự chủ, quản lý môi trường tốt"
            }
          },
          {
            code: "LC-3",
            name: "Mức độ tham gia & hưởng lợi của cộng đồng địa phương",
            isQuant: false,
            weight: 0.35,
            question: "Bao nhiêu hộ tham gia và thu nhập tăng thế nào?",
            levels: {
              1: "Có các hộ trong làng tham gia",
              2: "Nhiều hộ tham gia",
              3: "Nhiều hộ tham gia, thu nhập cải thiện",
              4: "Phần lớn cộng đồng tham gia, thu nhập tăng",
              5: "Phần lớn cộng đồng tham gia, thu nhập tăng rõ, có số liệu"
            }
          }
        ]
      },
      {
        id: "tien-phong-7",
        code: "AT",
        group: "tien-phong",
        groupLabel: "Tiên phong",
        name: "Trải nghiệm ẩm thực du lịch của năm",
        councilWeight: 0.40,
        readerWeight: 0.60,
        criteriaCount: 3,
        criteria: [
          {
            code: "AT-1",
            name: "Chất lượng & tính đặc trưng, sáng tạo của ẩm thực",
            isQuant: false,
            weight: 0.45,
            question: "Ẩm thực có chất lượng cao và mang bản sắc/câu chuyện Việt rõ nét không?",
            levels: {
              1: "Ẩm thực chất lượng ổn định",
              2: "Chất lượng tốt, có món đặc trưng",
              3: "Chất lượng tốt, có món/câu chuyện đặc trưng",
              4: "Chất lượng rất tốt, sáng tạo trên nền bản sắc",
              5: "Chất lượng xuất sắc, sáng tạo trên nền bản sắc, được giải thưởng/xếp hạng uy tín"
            }
          },
          {
            code: "AT-2",
            name: "Chất lượng trải nghiệm phục vụ du khách",
            isQuant: false,
            weight: 0.30,
            question: "Không gian, phục vụ, khả năng phục vụ khách quốc tế có tốt không?",
            levels: {
              1: "Phục vụ đáp ứng yêu cầu",
              2: "Phục vụ tốt",
              3: "Phục vụ tốt, có thực đơn/nhân viên ngoại ngữ",
              4: "Trải nghiệm chuyên nghiệp, phục vụ tốt khách quốc tế",
              5: "Trải nghiệm trọn vẹn, chuyên nghiệp, là điểm đến của du khách"
            }
          },
          {
            code: "AT-3",
            name: "Mức độ lan tỏa truyền thông, giải thưởng quốc tế",
            isQuant: false,
            weight: 0.25,
            question: "Ẩm thực của ứng viên được truyền thông và các hệ thống xếp hạng, giải thưởng ghi nhận đến đâu?",
            levels: {
              1: "Được biết đến qua kênh của đơn vị",
              2: "Được báo chí/mạng xã hội trong nước nhắc đến",
              3: "Được truyền thông nhắc đến; có giải thưởng hoặc xếp hạng trong nước",
              4: "Có xếp hạng/giải thưởng khu vực, được truyền thông quốc tế nhắc đến",
              5: "Có giải thưởng/xếp hạng quốc tế uy tín (Michelin Guide, Asia's 50 Best…), được truyền thông quốc tế nhắc đến"
            }
          }
        ]
      },
      {
        id: "tien-phong-8",
        code: "DS",
        group: "tien-phong",
        groupLabel: "Tiên phong",
        name: "Gương mặt truyền thông du lịch của năm (Đại sứ)",
        councilWeight: 0.30,
        readerWeight: 0.70,
        criteriaCount: 3,
        criteria: [
          {
            code: "DS-1",
            name: "Tính sáng tạo, tiên phong trong cách truyền tải nội dung du lịch",
            isQuant: false,
            weight: 0.40,
            question: "Nội dung có cách kể chuyện mới, chất lượng sản xuất cao không?",
            levels: {
              1: "Nội dung du lịch đều đặn, chất lượng ổn định",
              2: "Nội dung có đầu tư",
              3: "Nội dung có đầu tư, có góc nhìn riêng",
              4: "Cách kể sáng tạo, được nhiều người học theo",
              5: "Định dạng/cách kể tiên phong, tạo xu hướng, giúp điểm đến mới được biết đến"
            }
          },
          {
            code: "DS-2",
            name: "Tính xác thực, phù hợp với hình ảnh ngành du lịch",
            isQuant: false,
            weight: 0.30,
            question: "Nội dung có trung thực, minh bạch quảng cáo và phù hợp hình ảnh du lịch Việt Nam không?",
            levels: {
              1: "Nội dung chính xác",
              2: "Nội dung chính xác, có gắn nhãn tài trợ",
              3: "Nội dung chính xác, minh bạch hợp tác thương mại",
              4: "Nội dung chính xác, minh bạch, lan tỏa giá trị tích cực",
              5: "Nội dung chính xác, minh bạch, lan tỏa giá trị tích cực, không có tranh cãi"
            }
          },
          {
            code: "DS-3",
            name: "Hiệu quả lan tỏa đo lường được (reach, engagement)",
            isQuant: true,
            weight: 0.30,
            question: "Chỉ số = 60% tỷ lệ tương tác + 40% tổng lượt tiếp cận nội dung du lịch trong kỳ; xếp hạng trong shortlist",
            levels: {
              1: "Nhóm thấp nhất trong shortlist (điểm tính sẵn 1,0)",
              2: "Dưới mức giữa shortlist (≈ 2)",
              3: "Mức giữa shortlist (≈ 3)",
              4: "Trên mức giữa shortlist (≈ 4)",
              5: "Cao nhất trong shortlist (điểm tính sẵn 5,0)"
            }
          }
        ]
      },
      {
        id: "tien-phong-9",
        code: "CD",
        group: "tien-phong",
        groupLabel: "Tiên phong",
        name: "Chiến dịch quảng bá du lịch của năm",
        councilWeight: 0.50,
        readerWeight: 0.50,
        criteriaCount: 3,
        criteria: [
          {
            code: "CD-1",
            name: "Tính sáng tạo & thông điệp chiến dịch",
            isQuant: false,
            weight: 0.35,
            question: "Ý tưởng và thông điệp có mới, nhất quán và đúng mục tiêu không?",
            levels: {
              1: "Ý tưởng rõ ràng, thông điệp đúng mục tiêu",
              2: "Ý tưởng tốt",
              3: "Ý tưởng tốt, thông điệp rõ",
              4: "Ý tưởng sáng tạo, thông điệp mạnh",
              5: "Ý tưởng đột phá, thông điệp mạnh, triển khai đa kênh nhất quán"
            }
          },
          {
            code: "CD-2",
            name: "Hiệu quả kích cầu đo lường được",
            isQuant: false,
            weight: 0.40,
            question: "Chiến dịch đạt KPI và tạo kết quả kinh doanh (khách, lượt đặt) đến đâu?",
            levels: {
              1: "Có đặt KPI và đo lường kết quả",
              2: "Đạt một phần KPI",
              3: "Đạt KPI truyền thông; kết quả kinh doanh chưa rõ",
              4: "Đạt KPI truyền thông và có số liệu kinh doanh tăng",
              5: "Vượt KPI, có số liệu khách/lượt đặt tăng được xác minh"
            }
          },
          {
            code: "CD-3",
            name: "Độ phủ & hiệu quả lan tỏa truyền thông đa kênh",
            isQuant: false,
            weight: 0.25,
            question: "Chiến dịch phủ được bao nhiêu kênh và đạt hiệu quả lan tỏa đến đâu?",
            levels: {
              1: "Triển khai trên 1–2 kênh",
              2: "Triển khai đa kênh, độ phủ vừa",
              3: "Triển khai đa kênh, có số liệu reach/tương tác đạt KPI",
              4: "Đa kênh tích hợp, reach và tương tác vượt KPI",
              5: "Đa kênh tích hợp (online, offline, quốc tế), reach và tương tác vượt KPI, có earned media lớn"
            }
          }
        ]
      }
    ];

    // ============================================================================
    // 2. DỮ LIỆU HỒ SƠ ĐỀ CỬ (CHUẨN CẤU TRÚC LINK MẪU VERCEL)
    // ============================================================================
    const PROFILES_BY_CATEGORY = {};

    // ============================================================================
    // 3. STATE QUẢN LÝ GỌN NHẸ
    // ============================================================================
    let appState = {
      currentStep: 1, // 1: Giải thưởng, 2: Chọn hồ sơ, 3: Chấm điểm, 4: Hoàn thành
      selectedCategoryId: "tru-cot-1",
      selectedProfileId: "tru-cot-1-ho-so-1",
      rightPanelPhase: "questions", // 'questions' (Ghi câu hỏi trước) -> 'scoring' (Bấm Next hiện thang điểm 1..5)
      activeGalleryIndex: 0,
      evaluations: {}
    };

    function loadSavedState() {
      try {
        const raw = localStorage.getItem("vta2026_bgk_clean_v2");
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && parsed.evaluations) {
            appState.evaluations = parsed.evaluations;
          }
        }
      } catch (e) {}
    }

    function saveState() {
      try {
        localStorage.setItem("vta2026_bgk_clean_v2", JSON.stringify({
          evaluations: appState.evaluations
        }));
      } catch (e) {}
    }

    function getCategoryById(catId) {
      return AWARD_CATEGORIES.find(c => c.id === catId) || AWARD_CATEGORIES[0];
    }

    function getProfileById(catId, profileId) {
      const list = PROFILES_BY_CATEGORY[catId] || [];
      return list.find(p => p.id === profileId) || list[0];
    }

    function getOrCreateEvaluation(profileId, category) {
      if (!appState.evaluations[profileId]) {
        const profile = getProfileById(category.id, profileId);
        const initialScores = {};
        category.criteria.forEach(c => {
          if (c.isQuant && profile) {
            initialScores[c.code] = Math.round(profile.quantPreScore);
          }
        });
        appState.evaluations[profileId] = {
          criteriaQuestions: {},
          scores: initialScores,
          notes: {},
          status: "unscored"
        };
      }
      return appState.evaluations[profileId];
    }

    function computeJudgeScore(category, evalRecord) {
      if (!evalRecord || !evalRecord.scores) return null;
      let total = 0;
      let count = 0;
      category.criteria.forEach(c => {
        const sc = evalRecord.scores[c.code];
        if (typeof sc === "number" && sc >= 1 && sc <= 5) {
          total += sc * c.weight;
          count++;
        }
      });
      if (count === 0) return null;
      return {
        weightedScore: Number(total.toFixed(2)),
        answeredCount: count,
        totalCriteria: category.criteria.length
      };
    }

    // Kiểm tra điều kiện hoàn tất: chấm đủ tiêu chí + riêng 5 điểm (Xuất sắc) bắt buộc có ghi chú lý do
    function validateScoringSubmission(category, evalRecord) {
      const missingScores = [];
      const missingExcellenceNotes = [];

      category.criteria.forEach(c => {
        const sc = evalRecord.scores[c.code];
        const note = (evalRecord.notes[c.code] || "").trim();
        if (typeof sc !== "number" || sc < 1 || sc > 5) {
          missingScores.push(c.code);
        } else if (sc === 5 && note.length < 3) {
          missingExcellenceNotes.push(c.code);
        }
      });

      return {
        isValid: missingScores.length === 0 && missingExcellenceNotes.length === 0,
        missingScores,
        missingExcellenceNotes
      };
    }

    function getCompletionStats() {
      let truCotDone = 0;
      let tienPhongDone = 0;
      AWARD_CATEGORIES.forEach(cat => {
        const profiles = PROFILES_BY_CATEGORY[cat.id] || [];
        const hasDone = profiles.some(p => {
          const ev = appState.evaluations[p.id];
          return ev && ev.status === "completed";
        });
        if (hasDone) {
          if (cat.group === "tru-cot") truCotDone++;
          else tienPhongDone++;
        }
      });
      return { truCotDone, tienPhongDone };
    }

    // ============================================================================
    // 4. RENDER THANH TIẾN TRÌNH 4 BƯỚC (STYLE KHẢO SÁT)
    // ============================================================================
    function renderStepIndicator() {
      const bar = document.getElementById("stepIndicatorBar");
      if (!bar) return;
      const steps = [
        { num: "01", label: "Giải thưởng", step: 1 },
        { num: "02", label: "Chọn hồ sơ", step: 2 },
        { num: "03", label: "Đánh giá", step: 3 },
        { num: "04", label: "Hoàn thành", step: 4 }
      ];
      bar.innerHTML = steps.map(s => {
        const active = appState.currentStep === s.step;
        const done = appState.currentStep > s.step;
        return `
          <button
            type="button"
            onclick="goToStep(${s.step})"
            class="px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              active
                ? 'bg-teal-600 text-white shadow-xs'
                : done
                ? 'bg-teal-50 text-teal-700 hover:bg-teal-100'
                : 'text-slate-500 hover:bg-slate-100'
            }"
          >
            <span class="text-[11px] font-bold ${active ? 'text-teal-100' : done ? 'text-teal-600' : 'text-slate-400'}">${done ? '✓' : s.num}</span>
            <span class="hidden sm:inline">${s.label}</span>
          </button>
        `;
      }).join("");
    }

    // ============================================================================
    // 9. CÁC HÀM XỬ LÝ SỰ KIỆN
    // ============================================================================
    function renderAll() {
      renderStepIndicator();
      const container = document.getElementById("appStepContainer");
      if (!container) return;
      if (appState.currentStep === 1) container.innerHTML = renderStep1Categories();
      else if (appState.currentStep === 2) container.innerHTML = renderStep2Profiles();
      else if (appState.currentStep === 3) container.innerHTML = renderStep3Workspace();
      else if (appState.currentStep === 4) container.innerHTML = renderStep4Completed();
    }

    function goToStep(stepNum) {
      appState.currentStep = stepNum;
      renderAll();
    }

    function selectCategory(catId) {
      appState.selectedCategoryId = catId;
      const list = PROFILES_BY_CATEGORY[catId] || [];
      if (list.length > 0) appState.selectedProfileId = list[0].id;
      appState.activeGalleryIndex = 0;
      renderAll();
    }

    function proceedFromStep1() {
      appState.currentStep = 2;
      renderAll();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function selectProfileCard(profileId) {
      appState.selectedProfileId = profileId;
      renderAll();
    }

    function openProfileForScoring(profileId, ev) {
      if (ev && ev.stopPropagation) ev.stopPropagation();
      appState.selectedProfileId = profileId;
      appState.activeGalleryIndex = 0;
      appState.rightPanelPhase = "questions";
      appState.currentStep = 3;
      renderAll();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function proceedFromStep2() {
      appState.activeGalleryIndex = 0;
      appState.rightPanelPhase = "questions";
      appState.currentStep = 3;
      renderAll();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function switchProfileInStep3(profileId) {
      appState.selectedProfileId = profileId;
      appState.activeGalleryIndex = 0;
      appState.rightPanelPhase = "questions";
      renderAll();
    }

    function setRightPanelPhase(phase) {
      appState.rightPanelPhase = phase;
      renderAll();
    }

    function proceedToScoringPhase() {
      saveState();
      appState.rightPanelPhase = "scoring";
      renderAll();
    }

    function handleCriterionQuestionInput(code, val) {
      const category = getCategoryById(appState.selectedCategoryId);
      const evalRecord = getOrCreateEvaluation(appState.selectedProfileId, category);
      evalRecord.criteriaQuestions[code] = val;
      saveState();
    }

    function selectCriterionScore(code, scoreVal) {
      const category = getCategoryById(appState.selectedCategoryId);
      const evalRecord = getOrCreateEvaluation(appState.selectedProfileId, category);
      evalRecord.scores[code] = scoreVal;
      saveState();
      renderAll();
    }

    function handleCriterionNoteInput(code, val) {
      const category = getCategoryById(appState.selectedCategoryId);
      const evalRecord = getOrCreateEvaluation(appState.selectedProfileId, category);
      evalRecord.notes[code] = val;
      saveState();
      const validation = validateScoringSubmission(category, evalRecord);
      const submitBtn = document.querySelector('button[onclick="submitProfileEvaluation()"]');
      if (submitBtn) {
        submitBtn.disabled = !validation.isValid;
      }
    }

    function submitProfileEvaluation() {
      const category = getCategoryById(appState.selectedCategoryId);
      const evalRecord = getOrCreateEvaluation(appState.selectedProfileId, category);
      const validation = validateScoringSubmission(category, evalRecord);
      if (!validation.isValid) {
        showToast("Vui lòng chấm đủ điểm và nhập lý do cho mức 5 (Xuất sắc)");
        return;
      }
      evalRecord.status = "completed";
      saveState();
      appState.currentStep = 4;
      renderAll();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function goToNextProfileInCategory() {
      const profiles = PROFILES_BY_CATEGORY[appState.selectedCategoryId] || [];
      const idx = profiles.findIndex(p => p.id === appState.selectedProfileId);
      const nextIdx = (idx + 1) % profiles.length;
      appState.selectedProfileId = profiles[nextIdx].id;
      appState.activeGalleryIndex = 0;
      appState.rightPanelPhase = "questions";
      appState.currentStep = 3;
      renderAll();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function setGalleryImage(idx) {
      appState.activeGalleryIndex = idx;
      renderAll();
    }

    function prevGalleryImage() {
      const profile = getProfileById(appState.selectedCategoryId, appState.selectedProfileId);
      const total = profile.gallery.length;
      appState.activeGalleryIndex = (appState.activeGalleryIndex - 1 + total) % total;
      renderAll();
    }

    function nextGalleryImage() {
      const profile = getProfileById(appState.selectedCategoryId, appState.selectedProfileId);
      const total = profile.gallery.length;
      appState.activeGalleryIndex = (appState.activeGalleryIndex + 1) % total;
      renderAll();
    }

    let toastTimer = null;
    function showToast(msg) {
      const box = document.getElementById("toastBox");
      const text = document.getElementById("toastMessage");
      if (!box || !text) return;
      text.textContent = msg;
      box.classList.remove("hidden");
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => box.classList.add("hidden"), 2500);
    }

    function escapeHtml(str) {
      return String(str || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }
