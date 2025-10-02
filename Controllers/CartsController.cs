using Microsoft.AspNetCore.Mvc;
using System.Diagnostics;
using VLXD_Ecom.Models;

namespace VLXD_Ecom.Controllers
{
    public class CartsController  : Controller
    {
        private readonly ILogger<CartsController> _logger;

        public CartsController(ILogger<CartsController> logger)
        {
            _logger = logger;
        }

        public IActionResult Cart()
        {
            return View();
        }

        
    }
}
