// Buying advice for the product category pages, keyed by categories.slug.
// General engineering guidance only; figures for one product belong to that
// product and its datasheet.
export type CategoryContent = {
  title: string;
  description: string;
  intro: string;
  questions: readonly { question: string; answer: string }[];
};

export const CATEGORY_CONTENT: Record<string, CategoryContent> = {
  "tam-pin-nang-luong-mat-troi": {
    title: "Tấm pin năng lượng mặt trời",
    description: "Tấm pin mặt trời LONGi, Jinko, AE Solar, Astronergy và các hãng khác do TIS cung cấp. Cách chọn công suất, loại cell và một hay hai mặt kính.",
    intro: "Chọn tấm pin theo diện tích mái trước, theo giá sau: mái hẹp nên ưu tiên hiệu suất cao để đặt được nhiều kWp hơn.",
    questions: [
      { question: "Nên chọn tấm pin một mặt kính hay hai mặt kính?", answer: "Tấm hai mặt kính nặng hơn nhưng bền với hơi ẩm và có thể nhận thêm ánh sáng ở mặt sau khi lắp trên khung nâng hoặc nền sáng màu. Khi lắp sát mái tôn, phần sáng mặt sau không đáng kể." },
      { question: "Hiệu suất tấm pin có quan trọng không?", answer: "Hiệu suất quyết định diện tích, không quyết định sản lượng của mỗi kWp. Hai tấm cùng 600 W cho sản lượng gần nhau, tấm có hiệu suất cao hơn chỉ nhỏ hơn. Mái rộng thì chênh lệch này ít ý nghĩa." },
      { question: "Cần đối chiếu gì trong datasheet?", answer: "Điện áp hở mạch Voc và dòng ngắn mạch Isc để ghép chuỗi với inverter, kích thước và khối lượng để tính khung, mức suy giảm hằng năm và điều kiện bảo hành." }
    ]
  },
  "bien-tan-inverter": {
    title: "Inverter hòa lưới và hybrid",
    description: "Inverter Deye, Solis, Growatt, Hypontech, Senergy, Huawei, Luxpower do TIS cung cấp. Cách chọn hòa lưới hay hybrid, một pha hay ba pha.",
    intro: "Chọn inverter hòa lưới nếu chỉ dùng điện ban ngày. Chọn hybrid nếu muốn lắp pin lưu trữ ngay hoặc về sau.",
    questions: [
      { question: "Inverter hòa lưới và hybrid khác nhau thế nào?", answer: "Inverter hòa lưới đổi điện từ tấm pin thành điện xoay chiều để dùng ngay và ngừng khi mất điện lưới. Inverter hybrid quản lý thêm pin lưu trữ và có thể cấp điện cho tải ưu tiên khi mất điện." },
      { question: "Chọn inverter một pha hay ba pha?", answer: "Theo nguồn điện của công trình. Nhà dùng điện một pha chọn inverter một pha. Xưởng, chợ, tòa nhà dùng điện ba pha nên chọn inverter ba pha để tải được chia đều." },
      { question: "Tổng công suất tấm pin có được lớn hơn inverter không?", answer: "Được, trong giới hạn nhà sản xuất cho phép. Tấm pin hiếm khi đạt công suất danh định, nên lắp dư một phần giúp inverter làm việc nhiều giờ hơn. Mức tối đa ghi trong datasheet của từng mã." }
    ]
  },
  "pin-luu-tru-lithium": {
    title: "Pin lưu trữ lithium",
    description: "Pin lưu trữ Dyness, Narada, LVTOPSUN, Deye, SVE và các hãng khác do TIS cung cấp. Cách tính dung lượng và kiểm tra tương thích với inverter.",
    intro: "Tính dung lượng theo lượng điện cần dùng buổi tối, rồi kiểm tra pin có trong danh sách tương thích của inverter hay không.",
    questions: [
      { question: "Cần bao nhiêu kWh lưu trữ?", answer: "Lấy điện dùng từ chiều tối đến sáng, chia cho mức xả cho phép của pin. Ví dụ cần 8 kWh mỗi đêm và pin cho xả 90% thì cần khoảng 9 kWh dung lượng danh định." },
      { question: "Pin 48 V và pin cao áp khác nhau thế nào?", answer: "Pin 48 V dòng điện lớn, dễ mở rộng, thường đi với inverter hybrid công suất nhỏ. Pin cao áp ghép nhiều mô-đun nối tiếp, dòng nhỏ hơn, thường dùng cho hệ công suất lớn. Hai loại không thay thế cho nhau trên cùng một inverter." },
      { question: "Vì sao phải kiểm tra tương thích?", answer: "Inverter và bộ quản lý pin BMS trao đổi dữ liệu qua cổng CAN hoặc RS485. Nếu không cùng giao thức, inverter không biết mức sạc thật của pin và có thể sạc, xả sai." }
    ]
  },
  "phu-kien-solar": {
    title: "Phụ kiện điện mặt trời",
    description: "Tủ điện bơm mặt trời, công tơ đo đếm, rail nhôm, kẹp, chân đế và phụ kiện lắp đặt điện mặt trời do TIS cung cấp.",
    intro: "Phụ kiện nhỏ nhưng quyết định độ bền của cả hệ thống. Hãy chọn theo loại mái và loại khung.",
    questions: [
      { question: "Công tơ thông minh dùng để làm gì?", answer: "Công tơ đo điện vào và ra tại điểm đấu nối rồi gửi cho inverter. Nhờ đó inverter có thể điều chỉnh công suất theo tải và hạn chế phát ngược lên lưới." },
      { question: "Chọn chân đế theo loại mái như thế nào?", answer: "Mái tôn sóng vuông dùng chân L hoặc kẹp seam tùy kiểu sóng, mái ngói dùng móc ngói, mái bằng dùng khung nâng. Vị trí bắt vít phải vào xà gồ và có gioăng chống dột." },
      { question: "Tủ bơm năng lượng mặt trời hoạt động ra sao?", answer: "Tủ chứa biến tần đổi điện một chiều từ tấm pin thành điện xoay chiều chạy bơm, tốc độ bơm thay đổi theo nắng. Cần khớp công suất, số pha của bơm và điện áp chuỗi pin." }
    ]
  }
};
