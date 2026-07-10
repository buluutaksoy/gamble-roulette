import unittest

from roulette_game import check_win, color_of


class TestColorOf(unittest.TestCase):
    def test_zero_is_green(self):
        self.assertEqual(color_of(0), "yeşil")

    def test_known_red_number(self):
        self.assertEqual(color_of(1), "kırmızı")

    def test_known_black_number(self):
        self.assertEqual(color_of(2), "siyah")


class TestCheckWin(unittest.TestCase):
    def test_number_bet_win(self):
        self.assertTrue(check_win(("number", 17, 35), 17))

    def test_number_bet_loss(self):
        self.assertFalse(check_win(("number", 17, 35), 18))

    def test_color_bet_win(self):
        self.assertTrue(check_win(("color", "kırmızı", 2), 1))

    def test_color_bet_loss(self):
        self.assertFalse(check_win(("color", "siyah", 2), 1))

    def test_parity_bet_win(self):
        self.assertTrue(check_win(("parity", "çift", 2), 2))

    def test_parity_bet_zero_is_always_a_loss(self):
        self.assertFalse(check_win(("parity", "çift", 2), 0))
        self.assertFalse(check_win(("parity", "tek", 2), 0))

    def test_half_bet_win(self):
        self.assertTrue(check_win(("half", "1", 2), 10))
        self.assertTrue(check_win(("half", "2", 2), 25))

    def test_half_bet_zero_is_always_a_loss(self):
        self.assertFalse(check_win(("half", "1", 2), 0))
        self.assertFalse(check_win(("half", "2", 2), 0))


if __name__ == "__main__":
    unittest.main()
