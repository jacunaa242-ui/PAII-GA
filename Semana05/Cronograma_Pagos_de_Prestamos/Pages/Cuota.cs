namespace Cronograma_Pagos_de_Prestamos.Pages
{
    public class Cuota
    {
        public int NumeroCuota { get; set; }
        public decimal CapitalPagado { get; set; }
        public decimal Interes { get; set; }
        public decimal TotalCuota { get; set; }
        public decimal CapitalPendiente { get; set; }
        public DateTime Fecha { get; set; }
    }
}
