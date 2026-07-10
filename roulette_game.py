#!/usr/bin/env python3
"""Basit terminal rulet oyunu. Avrupa ruleti (0-36)."""

import random

RED_NUMBERS = {1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36}


def color_of(n):
    if n == 0:
        return "yeşil"
    return "kırmızı" if n in RED_NUMBERS else "siyah"


def spin():
    return random.randint(0, 36)


def get_bet():
    print("\nBahis türleri:")
    print("  1) Tek sayı (0-36)      -> 35x")
    print("  2) Kırmızı/Siyah        -> 2x")
    print("  3) Çift/Tek             -> 2x")
    print("  4) 1-18 / 19-36         -> 2x")
    while True:
        choice = input("Bahis türü seç (1-4): ").strip()
        if choice == "1":
            try:
                num = int(input("Sayı (0-36): ").strip())
                if 0 <= num <= 36:
                    return ("number", num, 35)
            except ValueError:
                pass
            print("Geçersiz sayı.")
        elif choice == "2":
            c = input("Kırmızı mı siyah mı? (k/s): ").strip().lower()
            if c in ("k", "s"):
                return ("color", "kırmızı" if c == "k" else "siyah", 2)
        elif choice == "3":
            c = input("Çift mi tek mi? (c/t): ").strip().lower()
            if c in ("c", "t"):
                return ("parity", "çift" if c == "c" else "tek", 2)
        elif choice == "4":
            c = input("1-18 mi 19-36 mı? (1/2): ").strip()
            if c in ("1", "2"):
                return ("half", c, 2)
        else:
            print("Geçersiz seçim, tekrar dene.")


def check_win(bet, result):
    kind, value, payout = bet
    if kind == "number":
        return value == result
    if kind == "color":
        return color_of(result) == value
    if kind == "parity":
        if result == 0:
            return False
        is_even = result % 2 == 0
        return (value == "çift") == is_even
    if kind == "half":
        if result == 0:
            return False
        return (value == "1" and 1 <= result <= 18) or (value == "2" and 19 <= result <= 36)
    return False


def main():
    balance = 100
    print("🎰 TERMINAL RULET 🎰")
    print(f"Başlangıç bakiyesi: {balance}")

    while balance > 0:
        print(f"\nBakiye: {balance}")
        try:
            wager = int(input("Bahis miktarı: ").strip())
        except ValueError:
            print("Geçersiz miktar.")
            continue
        if wager <= 0 or wager > balance:
            print("Geçersiz bahis miktarı.")
            continue

        bet = get_bet()
        input("Çarkı çevirmek için ENTER'a bas...")
        result = spin()
        print(f"\n🎯 Sonuç: {result} ({color_of(result)})")

        if check_win(bet, result):
            winnings = wager * bet[2]
            balance += winnings
            print(f"Kazandın! +{winnings}")
        else:
            balance -= wager
            print(f"Kaybettin. -{wager}")

        if balance <= 0:
            print("\nBakiyen bitti. Oyun sona erdi.")
            break

        again = input("\nDevam etmek için ENTER, çıkmak için Q: ").strip().lower()
        if again == "q":
            break

    print(f"\nSon bakiye: {balance}. Görüşürüz!")


if __name__ == "__main__":
    main()
