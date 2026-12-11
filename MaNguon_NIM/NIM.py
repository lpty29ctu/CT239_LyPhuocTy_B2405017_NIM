import os
import random

def in_trang_thai(dong):
    print("\n--- TRANG THAI HIEN TAI ---")
    for i, so_luong in enumerate(dong):
        sao = "* " * so_luong
        print(f"Dong {i} (Co {so_luong}): {sao}")
    print("---------------------------")

def kiem_tra_ket_thuc(dong):
    return all(so_luong == 0 for so_luong in dong)

def may_tinh_di(dong):
    nim_sum = 0
    for so_luong in dong:
        nim_sum ^= so_luong
        
    if nim_sum != 0:
        for i, so_luong in enumerate(dong):
            muc_tieu = so_luong ^ nim_sum
            if muc_tieu < so_luong:
                so_luong_lay = so_luong - muc_tieu
                dong[i] = muc_tieu
                return f"=> MAY TINH da lay {so_luong_lay} phan tu tu dong {i}."
    else:
        for i, so_luong in enumerate(dong):
            if so_luong > 0:
                dong[i] -= 1
                return f"=> MAY TINH da lay 1 phan tu tu dong {i}."

# HÀM MỚI: Thiết lập số đống và số phần tử
def tao_dong():
    os.system('cls' if os.name == 'nt' else 'clear')
    print("=== THIET LAP DONG NIM ===")
    print("1. Ngau nhien hinh bac thang (duoi 6 dong)")
    print("2. Tu chon (Ban tu nhap so luong dong va phan tu)")
    
    while True:
        try:
            chon = int(input("Chon cach thiet lap (1 hoac 2): "))
            if chon in [1, 2]:
                break
            print("[Loi] Vui long chon 1 hoac 2.")
        except ValueError:
            print("[Loi] Vui long nhap so.")

    dong = []
    if chon == 1:
        # Ngẫu nhiên từ 3 đến 5 đống (đảm bảo dưới 6 theo yêu cầu)
        so_dong = random.randint(3, 5) 
        
        # Chọn số lượng phần tử ngẫu nhiên cho đống đầu tiên (từ 1 đến 3)
        phan_tu_dau = random.randint(1, 3)
        
        # Các đống sau tự động cộng thêm 1 so với đống trước
        for i in range(so_dong):
            dong.append(phan_tu_dau + i)
            
        print("\n=> Da tao ngau nhien cac dong theo hinh bac thang!")
        input("Nhan Enter de tiep tuc...")
    else:
        while True:
            try:
                so_dong = int(input("\nNhap so luong dong (1 - 500): "))
                if 1 <= so_dong <= 500:
                    break
                print("[Loi] So luong dong phai tu 1 den 500.")
            except ValueError:
                print("[Loi] Vui long nhap so.")
        
        for i in range(so_dong):
            while True:
                try:
                    # Gợi ý nhập để người dùng nếu muốn cũng có thể tự tạo bậc thang
                    so_luong = int(input(f"Nhap so luong phan tu cho Dong {i}: "))
                    if so_luong > 0:
                        dong.append(so_luong)
                        break
                    print("[Loi] So luong phan tu phai lon hon 0.")
                except ValueError:
                    print("[Loi] Vui long nhap so.")
    
    return dong

def main():
    # BƯỚC 1: Khởi tạo đống trước khi chọn chế độ
    dong = tao_dong()
    thong_bao_cu = "Tro choi bat dau!"
    
    # BƯỚC 2: Chọn chế độ chơi
    os.system('cls' if os.name == 'nt' else 'clear')
    print("=== CHAO MUNG DEN VOI TRO CHOI NIM ===")
    in_trang_thai(dong)
    print("1. Che do: Nguoi vs Nguoi")
    print("2. Che do: Nguoi vs May")
    
    while True:
        try:
            che_do_choi = int(input("\nChon che do choi (1 hoac 2): "))
            if che_do_choi in [1, 2]:
                break
            print("[Loi] Vui long chon 1 hoac 2.")
        except ValueError:
            print("[Loi] Vui long nhap so.")
    
    nguoi_di_truoc = 1
    if che_do_choi == 2:
        print("\nBan muon ai di truoc?")
        print("1. Nguoi di truoc")
        print("2. May di truoc")
        while True:
            try:
                nguoi_di_truoc = int(input("Chon (1 hoac 2): "))
                if nguoi_di_truoc in [1, 2]:
                    break
                print("[Loi] Vui long chon 1 hoac 2.")
            except ValueError:
                print("[Loi] Vui long nhap so.")
        
    luot_hien_tai = nguoi_di_truoc

    # BƯỚC 3: Vòng lặp trò chơi
    while not kiem_tra_ket_thuc(dong):
        os.system('cls' if os.name == 'nt' else 'clear')
        print("=== TRO CHOI NIM ===")
        print(thong_bao_cu)
        in_trang_thai(dong)
        
        la_luot_cua_may = (che_do_choi == 2 and luot_hien_tai == 2)
        
        if la_luot_cua_may:
            print(">> Luot cua MAY TINH <<")
            thong_bao_cu = may_tinh_di(dong)
        else:
            nguoi_choi_str = f"Nguoi choi {luot_hien_tai}" if che_do_choi == 1 else "BAN"
            print(f">> Luot cua {nguoi_choi_str} <<")
            
            hop_le = False
            while not hop_le:
                try:
                    chi_so_dong = int(input(f"Nhap thu tu dong (0 den {len(dong)-1}): "))
                    if chi_so_dong < 0 or chi_so_dong >= len(dong) or dong[chi_so_dong] == 0:
                        print("[Loi] Dong khong hop le hoac da rong! Vui long chon lai.")
                        continue
                    
                    # TỐI ƯU UX: Tự động lấy nếu đống chỉ còn 1 phần tử
                    if dong[chi_so_dong] == 1:
                        so_luong_lay = 1
                        print(f"(He thong tu dong lay 1 phan tu duy nhat con lai trong dong {chi_so_dong})")
                        input("Nhan Enter de xac nhan...") # Tạm dừng để người chơi kịp nhìn
                        hop_le = True
                    else:
                        so_luong_lay = int(input(f"Nhap so luong muon lay (1 den {dong[chi_so_dong]}): "))
                        if so_luong_lay < 1 or so_luong_lay > dong[chi_so_dong]:
                            print("[Loi] So luong lay khong hop le! Vui long nhap lai.")
                        else:
                            hop_le = True
                except ValueError:
                    print("[Loi] Vui long nhap so hop le.")
                    
            dong[chi_so_dong] -= so_luong_lay
            
            if che_do_choi == 1:
                thong_bao_cu = f"=> {nguoi_choi_str} da lay {so_luong_lay} phan tu tu dong {chi_so_dong}."
            else:
                thong_bao_cu = f"=> Ban da lay {so_luong_lay} phan tu tu dong {chi_so_dong}."
                
        if kiem_tra_ket_thuc(dong):
            os.system('cls' if os.name == 'nt' else 'clear')
            print("=== KET QUA ===")
            print(thong_bao_cu)
            in_trang_thai(dong)
            print("\n**************************************")
            if la_luot_cua_may:
                print("*** MAY TINH DA GIANH CHIEN THANG! ***")
            elif che_do_choi == 1:
                print(f"*** {nguoi_choi_str} DA CHIEN THANG! ***")
            else:
                print("*** CHUC MUNG! BAN DA CHIEN THANG! ***")
            print("**************************************")
            break
            
        luot_hien_tai = 2 if luot_hien_tai == 1 else 1

if __name__ == "__main__":
    main()