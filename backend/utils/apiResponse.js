class ApiResponse {
  constructor(statusCode = 200,  message = "Success",data = null ) { 
    this.success = true;
    this.message = message;
    this.statusCode = statusCode;
    this.data = data;
  }
}

export default ApiResponse;