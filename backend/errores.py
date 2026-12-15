
class ErrorIdNoEncontrado(Exception):
     def __init__(self,tipo_articulo,campo,mensaje):
          self.tipo_articulo = tipo_articulo
          self.campo = campo
          self.mensaje = mensaje
          super().__init__(f"{mensaje} : Tipo '{tipo_articulo}', ID enviado: {campo} ")
class ErrorPadreInexistente(Exception):
     def __init__(self,detalle_id,padre_id):
          self.detalle_id = detalle_id
          self.padre_id = padre_id
          self.mensaje = f"Dato corrupto: El hijo {detalle_id} busca al padre {padre_id}, pero no existe"
          super().__init__(self.mensaje)
class ErrorEstadoOrdenInvalido(Exception):
     def __init__(self,orden_id,estado_actual, mensaje = "La orden no puede modificarse en su estado"):
          self.orden_id = orden_id
          self.estado_actual = estado_actual
          self.mensaje = mensaje
          super().__init__(f"{mensaje}. OrdenID: {orden_id}, estado actual: '{estado_actual}'")
class ErrorTotalOrdenInvalida(Exception):
     def __init__(self,total: int, mensaje: str = "La orden debe tener un total mayor a cero"):
          self.total = total
          self.mensaje = mensaje
          super().__init__(f"{mensaje}. Total calculado{total}")
class ErrorModificadorNoPermitido(Exception):
     def __init__(self, platillo_id: int, modificador_id: int):
          self.platillo_id = platillo_id
          self.modificador_id = modificador_id
          self.mensaje = (
               f"El modificador {modificador_id} no está permitido para el platillo {platillo_id}"
          )
          super().__init__(self.mensaje)