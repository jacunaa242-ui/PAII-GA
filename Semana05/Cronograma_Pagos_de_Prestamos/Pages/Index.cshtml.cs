using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;

namespace Cronograma_Pagos_de_Prestamos.Pages
{
    public class IndexModel : PageModel
    {
        [BindProperty]
        public string Cliente { get; set; } = string.Empty;

        [BindProperty]
        public decimal MontoPrestamo { get; set; }

        [BindProperty]
        public decimal TasaInteres { get; set; }

        [BindProperty]
        public int NumeroCuotas { get; set; }

        public List<Cuota> ListaCuotas { get; set; } = new List<Cuota>();

        public string MensajeError { get; set; } = string.Empty;

        public void OnGet()
        {
        }

        public IActionResult OnPost()
        {
            ListaCuotas = new List<Cuota>();
            MensajeError = string.Empty;

            if (string.IsNullOrWhiteSpace(Cliente))
            {
                MensajeError = "Ingrese el nombre del cliente.";
            }
            else if (!ModelState.IsValid)
            {
                MensajeError = "Revise los valores ingresados y vuelva a intentarlo.";
            }
            else if (MontoPrestamo <= 0)
            {
                MensajeError = "El monto del préstamo debe ser mayor que cero.";
            }
            else if (TasaInteres < 0)
            {
                MensajeError = "La tasa de interés no puede ser negativa.";
            }
            else if (NumeroCuotas <= 0)
            {
                MensajeError = "El número de cuotas debe ser mayor que cero.";
            }

            if (!string.IsNullOrEmpty(MensajeError))
            {
                return Page();
            }

            decimal capitalPendiente = decimal.Round(MontoPrestamo, 2);
            decimal tasaMensual = TasaInteres / 100;
            decimal cuotaFija;

            if (tasaMensual == 0)
            {
                cuotaFija = capitalPendiente / NumeroCuotas;
            }
            else
            {
                decimal factor = 1;
                for (int i = 0; i < NumeroCuotas; i++)
                {
                    factor *= 1 + tasaMensual;
                }

                cuotaFija = capitalPendiente * (tasaMensual * factor) / (factor - 1);
            }

            DateTime fechaActual = DateTime.Today;

            for (int numero = 1; numero <= NumeroCuotas; numero++)
            {
                decimal interes = decimal.Round(capitalPendiente * tasaMensual, 2);
                decimal capitalPagado;
                decimal totalCuota;

                if (numero == NumeroCuotas)
                {
                    capitalPagado = capitalPendiente;
                    totalCuota = capitalPagado + interes;
                    capitalPendiente = 0;
                }
                else
                {
                    totalCuota = decimal.Round(cuotaFija, 2);
                    capitalPagado = decimal.Round(totalCuota - interes, 2);
                    capitalPendiente = decimal.Round(capitalPendiente - capitalPagado, 2);
                }

                Cuota cuota = new Cuota
                {
                    NumeroCuota = numero,
                    CapitalPagado = capitalPagado,
                    Interes = interes,
                    TotalCuota = totalCuota,
                    CapitalPendiente = capitalPendiente,
                    Fecha = fechaActual.AddMonths(numero)
                };

                ListaCuotas.Add(cuota);
            }

            return Page();
        }
    }
}
