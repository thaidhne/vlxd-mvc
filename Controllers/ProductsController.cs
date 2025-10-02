using Microsoft.AspNetCore.Mvc;

namespace VLXD_Ecom.Controllers
{
    public class ProductsController : Controller
    {
        public IActionResult product()
        {
            return View();
        }
    }
}
