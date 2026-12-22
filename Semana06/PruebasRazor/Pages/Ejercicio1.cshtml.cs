using Microsoft.AspNetCore.Mvc.RazorPages;

namespace PruebasRazor.Pages
{
    public class Ejercicio1Model : PageModel
    {
        public List<int> OriginalNumbers { get; private set; } = new();
        public List<int> OriginalEvenNumbers { get; private set; } = new();
        public List<int> OriginalOddNumbers { get; private set; } = new();

        public List<int> RandomNumbers { get; private set; } = new();
        public List<int> EvenNumbers { get; private set; } = new();
        public List<int> OddNumbers { get; private set; } = new();
        public List<int> PrimeNumbers { get; private set; } = new();

        public void OnGet()
        {
            OriginalNumbers = new List<int> { 4, 7, 10, 13, 17, 20, 23, 28, 31, 36 };

            // Clasifica cada elemento una sola vez; los valores repetidos se conservan.
            foreach (int number in OriginalNumbers)
            {
                if (number % 2 == 0)
                {
                    OriginalEvenNumbers.Add(number);
                }
                else
                {
                    OriginalOddNumbers.Add(number);
                }
            }

            for (int index = 0; index < 20; index++)
            {
                int number = Random.Shared.Next(1, 101);
                RandomNumbers.Add(number);

                if (number % 2 == 0)
                {
                    EvenNumbers.Add(number);
                }
                else
                {
                    OddNumbers.Add(number);
                }

                if (IsPrime(number))
                {
                    PrimeNumbers.Add(number);
                }
            }
        }

        // Basta probar divisores hasta la raíz cuadrada del número.
        private static bool IsPrime(int number)
        {
            if (number < 2)
            {
                return false;
            }

            for (int divisor = 2; divisor <= number / divisor; divisor++)
            {
                if (number % divisor == 0)
                {
                    return false;
                }
            }

            return true;
        }
    }
}
